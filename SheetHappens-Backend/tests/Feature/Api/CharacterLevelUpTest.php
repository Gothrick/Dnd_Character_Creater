<?php

use App\Models\Ability;
use App\Models\Character;
use App\Models\CharacterClass;
use App\Models\Feature;
use App\Models\Race;
use App\Models\Subclass;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

function levelUpCharacter(User $user, int $level = 3, ?int $subclassId = null): Character
{
    $characterClass = CharacterClass::factory()->create(['subclass_level' => 3]);
    $race = Race::factory()->create();

    return Character::factory()->create([
        'user_id' => $user->id,
        'race_id' => $race->id,
        'class_id' => $characterClass->id,
        'subclass_id' => $subclassId,
        'level' => $level,
    ]);
}

test('cannot level up past level 5', function () {
    $user = User::factory()->create();
    $character = levelUpCharacter($user, level: 5);

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$character->id}/level-up", [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['level']);
});

test('requires ability increases at an ASI level', function () {
    $user = User::factory()->create();
    $characterClass = CharacterClass::factory()->create(['subclass_level' => 3]);
    $feature = Feature::factory()->create();
    $characterClass->features()->attach($feature->id, ['level_required' => 4, 'grants_asi' => true]);
    $subclass = Subclass::factory()->create(['class_id' => $characterClass->id]);
    $race = Race::factory()->create();

    $character = Character::factory()->create([
        'user_id' => $user->id,
        'race_id' => $race->id,
        'class_id' => $characterClass->id,
        'subclass_id' => $subclass->id,
        'level' => 3,
    ]);

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$character->id}/level-up", [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['ability_increases']);
});

test('rejects an ability increase that does not sum to 2', function () {
    $user = User::factory()->create();
    $characterClass = CharacterClass::factory()->create(['subclass_level' => 3]);
    $feature = Feature::factory()->create();
    $characterClass->features()->attach($feature->id, ['level_required' => 4, 'grants_asi' => true]);
    $subclass = Subclass::factory()->create(['class_id' => $characterClass->id]);
    $race = Race::factory()->create();
    $ability = Ability::factory()->create();

    $character = Character::factory()->create([
        'user_id' => $user->id,
        'race_id' => $race->id,
        'class_id' => $characterClass->id,
        'subclass_id' => $subclass->id,
        'level' => 3,
    ]);
    $character->abilities()->attach($ability->id, ['base_score' => 14]);

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$character->id}/level-up", [
        'ability_increases' => [['ability_id' => $ability->id, 'amount' => 1]],
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['ability_increases']);
});

test('rejects an ability increase that would exceed 20', function () {
    $user = User::factory()->create();
    $characterClass = CharacterClass::factory()->create(['subclass_level' => 3]);
    $feature = Feature::factory()->create();
    $characterClass->features()->attach($feature->id, ['level_required' => 4, 'grants_asi' => true]);
    $subclass = Subclass::factory()->create(['class_id' => $characterClass->id]);
    $race = Race::factory()->create();
    $ability = Ability::factory()->create();

    $character = Character::factory()->create([
        'user_id' => $user->id,
        'race_id' => $race->id,
        'class_id' => $characterClass->id,
        'subclass_id' => $subclass->id,
        'level' => 3,
    ]);
    $character->abilities()->attach($ability->id, ['base_score' => 19]);

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$character->id}/level-up", [
        'ability_increases' => [['ability_id' => $ability->id, 'amount' => 2]],
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['ability_increases']);
});

test('levels up successfully with a valid ability increase', function () {
    $user = User::factory()->create();
    $characterClass = CharacterClass::factory()->create(['subclass_level' => 3]);
    $feature = Feature::factory()->create();
    $characterClass->features()->attach($feature->id, ['level_required' => 4, 'grants_asi' => true]);
    $subclass = Subclass::factory()->create(['class_id' => $characterClass->id]);
    $race = Race::factory()->create();
    $ability = Ability::factory()->create();

    $character = Character::factory()->create([
        'user_id' => $user->id,
        'race_id' => $race->id,
        'class_id' => $characterClass->id,
        'subclass_id' => $subclass->id,
        'level' => 3,
    ]);
    $character->abilities()->attach($ability->id, ['base_score' => 14]);

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$character->id}/level-up", [
        'ability_increases' => [['ability_id' => $ability->id, 'amount' => 2]],
    ])->assertOk()
        ->assertJsonPath('data.level', 4);
});

test('requires a subclass at the class subclass level', function () {
    $user = User::factory()->create();
    $character = levelUpCharacter($user, level: 2, subclassId: null);

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$character->id}/level-up", [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['subclass_id']);
});

test('rejects a subclass that does not belong to the characters class', function () {
    $user = User::factory()->create();
    $character = levelUpCharacter($user, level: 2, subclassId: null);
    $otherClass = CharacterClass::factory()->create();
    $wrongSubclass = Subclass::factory()->create(['class_id' => $otherClass->id]);

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$character->id}/level-up", [
        'subclass_id' => $wrongSubclass->id,
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['subclass_id']);
});

test('a user cannot level up another users character', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();
    $character = levelUpCharacter($owner, level: 3);

    Sanctum::actingAs($otherUser);

    $this->postJson("/api/characters/{$character->id}/level-up", [])
        ->assertNotFound();
});

test('level preview shows pending subclass choice for a class that picks at level 1', function () {
    $user = User::factory()->create();
    $characterClass = CharacterClass::factory()->create(['subclass_level' => 1]);
    Subclass::factory()->create(['class_id' => $characterClass->id]);
    $race = Race::factory()->create();

    $character = Character::factory()->create([
        'user_id' => $user->id,
        'race_id' => $race->id,
        'class_id' => $characterClass->id,
        'subclass_id' => null,
        'level' => 1,
    ]);

    Sanctum::actingAs($user);

    $this->getJson("/api/characters/{$character->id}/level-preview")
        ->assertOk()
        ->assertJsonPath('target_level', 2)
        ->assertJsonPath('requires_subclass_choice', false)
        ->assertJsonPath('requires_ability_score_improvement', false);
});

test('level preview flags an ASI level correctly', function () {
    $user = User::factory()->create();
    $characterClass = CharacterClass::factory()->create(['subclass_level' => 3]);
    $feature = Feature::factory()->create();
    $characterClass->features()->attach($feature->id, ['level_required' => 4, 'grants_asi' => true]);
    $subclass = Subclass::factory()->create(['class_id' => $characterClass->id]);
    $race = Race::factory()->create();

    $character = Character::factory()->create([
        'user_id' => $user->id,
        'race_id' => $race->id,
        'class_id' => $characterClass->id,
        'subclass_id' => $subclass->id,
        'level' => 3,
    ]);

    Sanctum::actingAs($user);

    $this->getJson("/api/characters/{$character->id}/level-preview")
        ->assertOk()
        ->assertJsonPath('target_level', 4)
        ->assertJsonPath('requires_ability_score_improvement', true)
        ->assertJsonCount(1, 'unlocked_features');
});

test('level preview reports max level reached at level 5', function () {
    $user = User::factory()->create();
    $character = levelUpCharacter($user, level: 5);

    Sanctum::actingAs($user);

    $this->getJson("/api/characters/{$character->id}/level-preview")
        ->assertOk()
        ->assertJsonPath('max_level_reached', true);
});

test('a user cannot preview another users character level up', function () {
    $owner = User::factory()->create();
    $otherUser = User::factory()->create();
    $character = levelUpCharacter($owner, level: 3);

    Sanctum::actingAs($otherUser);

    $this->getJson("/api/characters/{$character->id}/level-preview")
        ->assertNotFound();
});
