<?php

use App\Models\Ability;
use App\Models\Background;
use App\Models\Character;
use App\Models\CharacterClass;
use App\Models\FightingStyle;
use App\Models\Language;
use App\Models\Race;
use App\Models\Skill;
use App\Models\Subclass;
use App\Models\User;
use App\Models\Weapon;
use Laravel\Sanctum\Sanctum;

beforeEach(fn () => $this->seed());

/**
 * A minimal, PHB-valid Human Fighter with the Acolyte background: no
 * subrace, no racial sub-choice, no fighting-style/skill overlap with the
 * background's fixed skills, no spellcasting — the simplest legal payload.
 *
 * @return array<string, mixed>
 */
function validCharacterPayload(): array
{
    $race = Race::query()->where('name', 'Human')->firstOrFail();
    $class = CharacterClass::query()->where('name', 'Fighter')->with('skills')->firstOrFail();
    $background = Background::query()->where('name', 'Acolyte')->with('skills')->firstOrFail();
    $fightingStyle = FightingStyle::query()->where('name', 'Dueling')->firstOrFail();
    $abilities = Ability::query()->orderBy('id')->get();
    $standardArray = [15, 14, 13, 12, 10, 8];

    $backgroundSkillIds = $background->skills->pluck('id');
    $classSkillChoices = $class->skills->whereNotIn('id', $backgroundSkillIds)->take(2);
    $languages = Language::query()->where('name', '!=', 'Common')->take(3)->pluck('id');

    return [
        'name' => 'Arannis',
        'race_id' => $race->id,
        'class_id' => $class->id,
        'background_id' => $background->id,
        'fighting_style_id' => $fightingStyle->id,
        'ability_score_method' => 'standard_array',
        'abilities' => $abilities->values()->map(fn (Ability $ability, int $index) => [
            'id' => $ability->id,
            'base_score' => $standardArray[$index],
        ])->all(),
        'skills' => $classSkillChoices->map(fn (Skill $skill) => [
            'id' => $skill->id, 'is_proficient' => true, 'source' => 'class',
        ])->values()->concat($backgroundSkillIds->map(fn ($id) => [
            'id' => $id, 'is_proficient' => true, 'source' => 'background',
        ]))->all(),
        'languages' => $languages->all(),
    ];
}

test('guests cannot access character endpoints', function () {
    $this->getJson('/api/characters')->assertUnauthorized();
});

test('a user can create, list, update and delete their characters', function () {
    $user = User::factory()->create();
    $weapon = Weapon::factory()->create();

    Sanctum::actingAs($user);

    $payload = validCharacterPayload();
    $payload['weapons'] = [['id' => $weapon->id, 'quantity' => 2, 'equipped' => true]];

    $create = $this->postJson('/api/characters', $payload);

    $create->assertCreated()
        ->assertJsonPath('data.name', 'Arannis')
        ->assertJsonPath('data.armor_class.label', 'Unarmored')
        ->assertJsonPath('data.weapons.0.quantity', 2)
        ->assertJsonPath('data.weapons.0.equipped', true);

    $character = Character::query()->where('user_id', $user->id)->firstOrFail();

    $this->getJson('/api/characters')->assertOk()->assertJsonCount(1, 'data');

    $this->patchJson("/api/characters/{$character->id}", [
        'name' => 'Arannis the Brave',
    ])->assertOk()->assertJsonPath('data.name', 'Arannis the Brave');

    $this->deleteJson("/api/characters/{$character->id}")->assertNoContent();
    expect(Character::find($character->id))->toBeNull();
});

test('a saved character lists every skill and all six saving throws', function () {
    Sanctum::actingAs(User::factory()->create());

    $response = $this->postJson('/api/characters', validCharacterPayload())->assertCreated();

    expect($response->json('data.skills'))->toHaveCount(Skill::query()->count())
        ->and($response->json('data.saving_throws'))->toHaveCount(6);

    // Human Fighter, standard array 15/14 in STR/DEX (+1 Human): STR 16 (+3)
    // is a proficient Fighter save, +3 + 2 proficiency = +5; DEX 15 (+2) is
    // not, so it stays +2.
    $saves = collect($response->json('data.saving_throws'))->keyBy('ability_name');
    expect($saves['Strength']['is_proficient'])->toBeTrue()
        ->and($saves['Strength']['modifier'])->toBe(5)
        ->and($saves['Dexterity']['is_proficient'])->toBeFalse()
        ->and($saves['Dexterity']['modifier'])->toBe(2);
});

test('a user cannot access another users character', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();
    $character = Character::factory()->create(['user_id' => $owner->id]);

    Sanctum::actingAs($otherUser);

    $this->getJson("/api/characters/{$character->id}")->assertNotFound();
    $this->patchJson("/api/characters/{$character->id}", ['name' => 'Stolen'])->assertNotFound();
    $this->deleteJson("/api/characters/{$character->id}")->assertNotFound();
});

test('character creation validates subclass ownership', function () {
    $user = User::factory()->create();
    $otherClass = CharacterClass::factory()->create();
    $subclass = Subclass::factory()->create(['class_id' => $otherClass->id]);

    Sanctum::actingAs($user);

    $payload = validCharacterPayload();
    $payload['subclass_id'] = $subclass->id;

    $this->postJson('/api/characters', $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['subclass_id']);
});

test('character creation enforces the 5 character limit', function () {
    $user = User::factory()->create();
    Character::factory()->count(5)->create(['user_id' => $user->id]);

    Sanctum::actingAs($user);

    $this->postJson('/api/characters', validCharacterPayload())
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['name']);
});

test('character creation requires a subrace when the race has one', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $payload = validCharacterPayload();
    $payload['race_id'] = Race::query()->where('name', 'Elf')->firstOrFail()->id;

    $this->postJson('/api/characters', $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['subrace_id']);
});

test('character creation validates point buy totals', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $payload = validCharacterPayload();
    $payload['ability_score_method'] = 'point_buy';
    $payload['abilities'] = collect($payload['abilities'])->map(fn (array $ability) => [
        'id' => $ability['id'], 'base_score' => 15,
    ])->all();

    $this->postJson('/api/characters', $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['abilities']);
});

test('authenticated users can read character creation references', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->getJson('/api/references/races')->assertOk();
    $this->getJson('/api/references/subraces')->assertOk();
    $this->getJson('/api/references/classes')->assertOk();
    $this->getJson('/api/references/subclasses')->assertOk();
    $this->getJson('/api/references/backgrounds')->assertOk();
    $this->getJson('/api/references/abilities')->assertOk();
    $this->getJson('/api/references/skills')->assertOk();
    $this->getJson('/api/references/features')->assertOk();
    $this->getJson('/api/references/languages')->assertOk();
    $this->getJson('/api/references/tools')->assertOk();
    $this->getJson('/api/references/draconic-ancestries')->assertOk();
    $this->getJson('/api/references/fighting-styles')->assertOk();
    $this->getJson('/api/references/spells')->assertOk();
    $this->getJson('/api/references/weapons')->assertOk();
});

test('the validate endpoint returns errors and warnings without persisting', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $payload = validCharacterPayload();
    $payload['ability_score_method'] = 'manual';

    $response = $this->postJson('/api/characters/validate', $payload);

    // No language preference is set for this user, so the message is
    // rendered in the app's default locale (config('app.locale') === 'en').
    $response->assertOk()
        ->assertJsonPath('errors', [])
        ->assertJsonPath('warnings.ability_score_method.0', "Manually entered scores can't be checked against a generation method.");

    expect(Character::count())->toBe(0);
});
