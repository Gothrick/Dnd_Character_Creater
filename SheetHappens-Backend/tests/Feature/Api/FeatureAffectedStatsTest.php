<?php

use App\Models\Ability;
use App\Models\Character;
use App\Models\CharacterClass;
use App\Models\Feature;
use App\Models\Race;
use App\Models\Subrace;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

beforeEach(fn () => $this->seed());

test('features list the sheet statistics they change, per the PHB', function () {
    $features = Feature::query()->get()->keyBy('name');

    expect($features['Unarmored Defense']->affected_stats)->toBe(['armor_class', 'ability:Dexterity', 'ability:Constitution'])
        ->and($features['Danger Sense']->affected_stats)->toBe(['saving_throw:Dexterity'])
        ->and($features['Fast Movement']->affected_stats)->toBe(['speed'])
        ->and($features['Stonecunning']->affected_stats)->toBe(['skill:History'])
        ->and($features['Expertise']->affected_stats)->toBe(['skills:expertise'])
        ->and($features['Gnome Cunning']->affected_stats)->toBe(['saving_throw:Intelligence', 'saving_throw:Wisdom', 'saving_throw:Charisma']);
});

test('features with no effect on a displayed statistic have none', function () {
    $features = Feature::query()->get()->keyBy('name');

    expect($features['Sneak Attack']->affected_stats)->toBeNull()
        ->and($features['Lucky']->affected_stats)->toBeNull();
});

test('the character response includes affected stats for class features and racial traits', function () {
    $user = User::factory()->create();
    $character = Character::factory()->create([
        'user_id' => $user->id,
        'race_id' => Race::query()->where('name', 'Dwarf')->value('id'),
        'subrace_id' => Subrace::query()->where('name', 'Hill Dwarf')->value('id'),
        'class_id' => CharacterClass::query()->where('name', 'Barbarian')->value('id'),
        'level' => 2,
    ]);
    $character->abilities()->sync(Ability::query()->pluck('id')->mapWithKeys(fn (int $id): array => [$id => ['base_score' => 10]])->all());

    Sanctum::actingAs($user);

    $response = $this->getJson("/api/characters/{$character->id}")->assertOk();

    $classFeatures = collect($response->json('data.features'))->pluck('affected_stats', 'name');
    $racialTraits = collect($response->json('data.racial_traits.features'))->pluck('affected_stats', 'name');

    expect($classFeatures['Unarmored Defense'])->toBe(['armor_class', 'ability:Dexterity', 'ability:Constitution'])
        ->and($classFeatures['Danger Sense'])->toBe(['saving_throw:Dexterity'])
        ->and($racialTraits['Darkvision'])->toBe(['darkvision'])
        ->and($racialTraits['Dwarven Toughness'])->toBe(['hit_points'])
        ->and($racialTraits['Dwarven Resilience'])->toBe([]);
});
