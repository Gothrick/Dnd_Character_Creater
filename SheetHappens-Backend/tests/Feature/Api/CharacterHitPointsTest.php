<?php

use App\Models\Ability;
use App\Models\Character;
use App\Models\CharacterClass;
use App\Models\Race;
use App\Models\Subrace;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

beforeEach(fn () => $this->seed());

/**
 * A seeded-reference character with the given base Constitution; every
 * other ability is 10. Race/subrace bonuses come from the real seeders.
 */
function hitPointsCharacter(User $user, string $className, string $raceName, ?string $subraceName, int $baseConstitution, int $level): Character
{
    $character = Character::factory()->create([
        'user_id' => $user->id,
        'race_id' => Race::query()->where('name', $raceName)->value('id'),
        'subrace_id' => $subraceName === null ? null : Subrace::query()->where('name', $subraceName)->value('id'),
        'class_id' => CharacterClass::query()->where('name', $className)->value('id'),
        'level' => $level,
    ]);

    $character->abilities()->sync(
        Ability::query()->get()->mapWithKeys(fn (Ability $ability): array => [
            $ability->id => ['base_score' => $ability->name === 'Constitution' ? $baseConstitution : 10],
        ])->all(),
    );

    return $character;
}

test('a new character is at full hit points', function () {
    $user = User::factory()->create();
    // Human Fighter, CON 13 + 1 (Human) = 14 → +2; level 1: d10 max 10 + 2 = 12.
    $character = hitPointsCharacter($user, 'Fighter', 'Human', null, 13, 1);

    Sanctum::actingAs($user);

    $this->getJson("/api/characters/{$character->id}")
        ->assertOk()
        ->assertJsonPath('data.hit_points.max', 12)
        ->assertJsonPath('data.hit_points.current', 12);
});

test('max hit points follow the level, constitution and dwarven toughness', function () {
    $user = User::factory()->create();
    // Hill Dwarf Cleric, CON 14 + 2 (Dwarf) = 16 → +3, Dwarven Toughness +1/level.
    // Level 1: 8 + 3 + 1 = 12; level 2: 12 + (5 + 3 + 1) = 21.
    $character = hitPointsCharacter($user, 'Cleric', 'Dwarf', 'Hill Dwarf', 14, 2);

    Sanctum::actingAs($user);

    $this->getJson("/api/characters/{$character->id}")
        ->assertOk()
        ->assertJsonPath('data.hit_points.max', 21)
        ->assertJsonPath('data.hit_points.current', 21);
});

test('current hit points can be edited between 0 and the maximum', function () {
    $user = User::factory()->create();
    $character = hitPointsCharacter($user, 'Fighter', 'Human', null, 13, 1);

    Sanctum::actingAs($user);

    $this->patchJson("/api/characters/{$character->id}", ['current_hp' => 5])
        ->assertOk()
        ->assertJsonPath('data.hit_points.current', 5)
        ->assertJsonPath('data.hit_points.max', 12);

    $this->patchJson("/api/characters/{$character->id}", ['current_hp' => 0])
        ->assertOk()
        ->assertJsonPath('data.hit_points.current', 0);

    $this->patchJson("/api/characters/{$character->id}", ['current_hp' => null])
        ->assertOk()
        ->assertJsonPath('data.hit_points.current', 12);
});

test('current hit points cannot exceed the maximum or go below 0', function (mixed $currentHitPoints) {
    $user = User::factory()->create();
    $character = hitPointsCharacter($user, 'Fighter', 'Human', null, 13, 1);

    Sanctum::actingAs($user);

    $this->patchJson("/api/characters/{$character->id}", ['current_hp' => $currentHitPoints])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['current_hp']);

    expect($character->fresh()->current_hp)->toBeNull();
})->with([13, -1, 'full']);

test('another users character hit points cannot be edited', function () {
    $owner = User::factory()->create();
    $character = hitPointsCharacter($owner, 'Fighter', 'Human', null, 13, 1);

    Sanctum::actingAs(User::factory()->create());

    $this->patchJson("/api/characters/{$character->id}", ['current_hp' => 50])->assertNotFound();

    expect($character->fresh()->current_hp)->toBeNull();
});

test('leveling up raises the maximum and keeps a wounded character damage', function () {
    $user = User::factory()->create();
    // Level 1 max 12 (see above), wounded to 5; level 2 adds 6 + 2 = 8 → max 20, current 13.
    $character = hitPointsCharacter($user, 'Fighter', 'Human', null, 13, 1);
    $character->update(['current_hp' => 5]);

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$character->id}/level-up", [])
        ->assertOk()
        ->assertJsonPath('data.hit_points.max', 20)
        ->assertJsonPath('data.hit_points.current', 13);
});

test('leveling up a character at full hit points keeps it at full', function () {
    $user = User::factory()->create();
    $character = hitPointsCharacter($user, 'Fighter', 'Human', null, 13, 1);

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$character->id}/level-up", [])
        ->assertOk()
        ->assertJsonPath('data.hit_points.max', 20)
        ->assertJsonPath('data.hit_points.current', 20);

    expect($character->fresh()->current_hp)->toBeNull();
});

test('a constitution increase at level up adds hit points for every level', function () {
    $user = User::factory()->create();
    // Human Fighter level 3, CON 13 + 1 = 14 (+2): 12 + 2 × 8 = 28, wounded to 10.
    // Level 4 ASI +2 CON → 16 (+3): 13 + 3 × 9 = 40, a gain of 12 → current 22.
    $character = hitPointsCharacter($user, 'Fighter', 'Human', null, 13, 3);
    $character->update(['current_hp' => 10]);
    $constitutionId = Ability::query()->where('name', 'Constitution')->value('id');

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$character->id}/level-up", [
        'ability_increases' => [['ability_id' => $constitutionId, 'amount' => 2]],
    ])
        ->assertOk()
        ->assertJsonPath('data.hit_points.max', 40)
        ->assertJsonPath('data.hit_points.current', 22);
});
