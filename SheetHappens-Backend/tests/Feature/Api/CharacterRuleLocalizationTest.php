<?php

use App\Models\Background;
use App\Models\CharacterClass;
use App\Models\Race;
use App\Models\User;
use App\Models\UserPreference;
use Laravel\Sanctum\Sanctum;

beforeEach(fn () => $this->seed());

/**
 * evaluate() only reaches validateName() once race/class/background all
 * resolve, so a minimal payload needs real ids even though this test cares
 * only about the (deliberately blank) name.
 *
 * @return array<string, mixed>
 */
function draftPayloadWithBlankName(): array
{
    return [
        'name' => '',
        'race_id' => Race::query()->where('name', 'Human')->value('id'),
        'class_id' => CharacterClass::query()->where('name', 'Fighter')->value('id'),
        'background_id' => Background::query()->where('name', 'Acolyte')->value('id'),
    ];
}

test('rule-violation messages follow the user\'s language preference', function () {
    $user = User::factory()->create();
    UserPreference::factory()->for($user)->create(['language' => 'fr']);
    Sanctum::actingAs($user);

    $this->postJson('/api/characters/validate', draftPayloadWithBlankName())
        ->assertOk()
        ->assertJsonPath('errors.name.0', 'Le nom du personnage est requis.');
});

test('rule-violation messages fall back to English with no language preference', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    expect($user->preferences)->toBeNull();

    $this->postJson('/api/characters/validate', draftPayloadWithBlankName())
        ->assertOk()
        ->assertJsonPath('errors.name.0', 'The character name is required.');
});
