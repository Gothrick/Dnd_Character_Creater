<?php

use App\Models\Background;
use App\Models\Character;
use App\Models\CharacterClass;
use App\Models\Race;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

beforeEach(fn () => $this->seed());

test('the edit page fields can be updated and cleared', function () {
    $user = User::factory()->create();
    $character = Character::factory()->create([
        'user_id' => $user->id,
        'name' => 'Rook',
        'alignment' => 'Lawful Good',
        'appearance' => 'Scarred.',
        'ideals' => 'Honor.',
    ]);

    Sanctum::actingAs($user);

    $this->patchJson("/api/characters/{$character->id}", [
        'name' => 'Rook the Bold',
        'alignment' => 'Chaotic Good',
        'appearance' => null,
        'personality_traits' => 'I never back down.',
        'ideals' => null,
        'bonds' => 'My clan.',
        'flaws' => 'Stubborn.',
    ])
        ->assertOk()
        ->assertJsonPath('data.name', 'Rook the Bold')
        ->assertJsonPath('data.alignment', 'Chaotic Good')
        ->assertJsonPath('data.appearance', null)
        ->assertJsonPath('data.personality_traits', 'I never back down.')
        ->assertJsonPath('data.ideals', null)
        ->assertJsonPath('data.bonds', 'My clan.')
        ->assertJsonPath('data.flaws', 'Stubborn.');
});

test('a character cannot be renamed to an empty name', function () {
    $user = User::factory()->create();
    $character = Character::factory()->create(['user_id' => $user->id, 'name' => 'Rook']);

    Sanctum::actingAs($user);

    $this->patchJson("/api/characters/{$character->id}", ['name' => ''])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['name']);

    expect($character->fresh()->name)->toBe('Rook');
});

test('deleting a character frees one of the five character slots', function () {
    $user = User::factory()->create();
    $characters = Character::factory()->count(5)->create(['user_id' => $user->id]);

    Sanctum::actingAs($user);

    $draft = [
        'name' => 'Sixth',
        'race_id' => Race::query()->where('name', 'Human')->value('id'),
        'class_id' => CharacterClass::query()->where('name', 'Fighter')->value('id'),
        'background_id' => Background::query()->where('name', 'Acolyte')->value('id'),
    ];
    // No language preference is set for this user, so the message is
    // rendered in the app's default locale (config('app.locale') === 'en').
    $limitMessage = 'You have already reached the limit of 5 characters.';

    expect($this->postJson('/api/characters/validate', $draft)->json('errors.name'))->toContain($limitMessage);

    $this->deleteJson("/api/characters/{$characters->first()->id}")->assertNoContent();

    expect($this->postJson('/api/characters/validate', $draft)->json('errors.name') ?? [])->not->toContain($limitMessage);
});
