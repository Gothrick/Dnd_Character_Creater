<?php

use App\Models\Ability;
use App\Models\Background;
use App\Models\Character;
use App\Models\CharacterClass;
use App\Models\Race;
use App\Models\Spell;
use App\Models\Subclass;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

beforeEach(fn () => $this->seed());

/**
 * A Human caster of the given class and level, every base score 14 (15
 * after the Human +1 → modifier +2), knowing the given spells (by name).
 *
 * @param  array<int, string>  $spellNames
 */
function caster(User $user, string $className, int $level, array $spellNames = [], ?string $subclassName = null): Character
{
    $character = Character::factory()->create([
        'user_id' => $user->id,
        'race_id' => Race::query()->where('name', 'Human')->value('id'),
        'class_id' => CharacterClass::query()->where('name', $className)->value('id'),
        'subclass_id' => $subclassName === null ? null : Subclass::query()->where('name', $subclassName)->value('id'),
        'background_id' => Background::query()->where('name', 'Sage')->value('id'),
        'level' => $level,
    ]);
    $character->abilities()->sync(Ability::query()->pluck('id')->mapWithKeys(fn (int $id): array => [$id => ['base_score' => 14]])->all());
    $character->spells()->sync(Spell::query()->whereIn('name', $spellNames)->pluck('id')->all());

    return $character;
}

function spellId(string $name): int
{
    return Spell::query()->where('name', $name)->value('id');
}

const WIZARD_START = ['Fire Bolt', 'Mage Hand', 'Light', 'Magic Missile', 'Shield', 'Sleep', 'Mage Armor', 'Grease', 'Identify'];

test('the sheet reports spell slots, cantrips known and prepared count for the character level', function () {
    $user = User::factory()->create();
    $wizard = caster($user, 'Wizard', 3, WIZARD_START, 'School of Evocation');

    Sanctum::actingAs($user);

    // Level 3 full caster: 4 first-level and 2 second-level slots; 3 cantrips;
    // INT 15 (+2) + level 3 = 5 prepared spells.
    $this->getJson("/api/characters/{$wizard->id}")
        ->assertOk()
        ->assertJsonPath('data.spellcasting.spell_slots', [['level' => 1, 'slots' => 4], ['level' => 2, 'slots' => 2]])
        ->assertJsonPath('data.spellcasting.max_spell_level', 2)
        ->assertJsonPath('data.spellcasting.cantrips_known_count', 3)
        ->assertJsonPath('data.spellcasting.prepared_spell_count', 5);
});

test('life domain spells are always prepared from the level the PHB grants them', function (int $level, array $domainSpells) {
    $user = User::factory()->create();
    $cleric = caster($user, 'Cleric', $level, ['Guidance', 'Light', 'Sacred Flame'], 'Life Domain');

    Sanctum::actingAs($user);

    $prepared = collect($this->getJson("/api/characters/{$cleric->id}")->assertOk()->json('data.spellcasting.prepared_spells'));

    expect($prepared->pluck('name')->sort()->values()->all())->toBe(collect($domainSpells)->sort()->values()->all())
        ->and($prepared->every(fn (array $spell): bool => $spell['always_prepared']))->toBeTrue();
})->with([
    'level 1' => [1, ['Bless', 'Cure Wounds']],
    'level 3' => [3, ['Bless', 'Cure Wounds', 'Lesser Restoration', 'Spiritual Weapon']],
    'level 5' => [5, ['Bless', 'Cure Wounds', 'Lesser Restoration', 'Spiritual Weapon', 'Beacon of Hope', 'Revivify']],
]);

test('the level-up preview says which spell choices the next level needs', function () {
    $user = User::factory()->create();
    $wizard = caster($user, 'Wizard', 3, WIZARD_START, 'School of Evocation');
    $cleric = caster($user, 'Cleric', 2, ['Guidance', 'Light', 'Sacred Flame'], 'Life Domain');
    $fighter = Character::factory()->create(['user_id' => $user->id, 'class_id' => CharacterClass::query()->where('name', 'Fighter')->value('id'), 'level' => 1]);

    Sanctum::actingAs($user);

    // Wizard 3 → 4: two spellbook spells up to level 2, and a 4th cantrip.
    $this->getJson("/api/characters/{$wizard->id}/level-preview")
        ->assertJsonPath('new_spellbook_spells', 2)
        ->assertJsonPath('max_spell_level', 2)
        ->assertJsonPath('new_cantrips', 1);
    // Cleric 2 → 3: no spellbook, no new cantrip, 2nd-level spells unlocked.
    $this->getJson("/api/characters/{$cleric->id}/level-preview")
        ->assertJsonPath('new_spellbook_spells', 0)
        ->assertJsonPath('max_spell_level', 2)
        ->assertJsonPath('new_cantrips', 0);
    $this->getJson("/api/characters/{$fighter->id}/level-preview")
        ->assertJsonPath('new_spellbook_spells', 0)
        ->assertJsonPath('max_spell_level', null)
        ->assertJsonPath('new_cantrips', 0);
});

test('a wizard adds two spells of a castable level to the spellbook on level up', function () {
    $user = User::factory()->create();
    $wizard = caster($user, 'Wizard', 2, WIZARD_START, 'School of Evocation');

    Sanctum::actingAs($user);

    // 2 → 3 unlocks 2nd-level spells.
    $response = $this->postJson("/api/characters/{$wizard->id}/level-up", [
        'spellbook_spells' => [spellId('Misty Step'), spellId('Thunderwave')],
    ])->assertOk();

    expect(collect($response->json('data.spellcasting.spellbook'))->pluck('name'))
        ->toContain('Misty Step', 'Thunderwave', 'Magic Missile')
        ->and($response->json('data.spellcasting.spell_slots'))->toBe([['level' => 1, 'slots' => 4], ['level' => 2, 'slots' => 2]])
        // The full sheet comes back, not a partial one.
        ->and($response->json('data.background.name'))->toBe('Sage');
});

test('a wizard spellbook pick must be two new, castable wizard spells', function (array $spellNames) {
    $user = User::factory()->create();
    // 1 → 2: only 1st-level spells are castable at level 2.
    $wizard = caster($user, 'Wizard', 1, WIZARD_START);
    $subclassId = Subclass::query()->where('name', 'School of Evocation')->value('id');

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$wizard->id}/level-up", [
        'subclass_id' => $subclassId,
        'spellbook_spells' => array_map(fn (string $name): int => spellId($name), $spellNames),
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['spellbook_spells']);

    expect($wizard->fresh()->level)->toBe(1);
})->with([
    'only one spell' => [['Thunderwave']],
    'three spells' => [['Thunderwave', 'Burning Hands', 'Feather Fall']],
    'a 2nd-level spell at level 2' => [['Thunderwave', 'Misty Step']],
    'a spell already in the book' => [['Thunderwave', 'Magic Missile']],
    'a cleric-only spell' => [['Thunderwave', 'Bless']],
    'a cantrip' => [['Thunderwave', 'Ray of Frost']],
]);

test('clerics and wizards learn one new cantrip at level 4', function () {
    $user = User::factory()->create();
    $cleric = caster($user, 'Cleric', 3, ['Guidance', 'Light', 'Sacred Flame'], 'Life Domain');
    $wisdomId = Ability::query()->where('name', 'Wisdom')->value('id');

    Sanctum::actingAs($user);

    $asi = ['ability_increases' => [['ability_id' => $wisdomId, 'amount' => 2]]];

    $this->postJson("/api/characters/{$cleric->id}/level-up", $asi)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['cantrip_id']);
    $this->postJson("/api/characters/{$cleric->id}/level-up", $asi + ['cantrip_id' => spellId('Fire Bolt')])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['cantrip_id']);
    $this->postJson("/api/characters/{$cleric->id}/level-up", $asi + ['cantrip_id' => spellId('Guidance')])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['cantrip_id']);

    $response = $this->postJson("/api/characters/{$cleric->id}/level-up", $asi + ['cantrip_id' => spellId('Thaumaturgy')])->assertOk();

    expect(collect($response->json('data.spellcasting.cantrips_known'))->pluck('name')->sort()->values()->all())
        ->toBe(['Guidance', 'Light', 'Sacred Flame', 'Thaumaturgy'])
        ->and($response->json('data.spellcasting.cantrips_known_count'))->toBe(4);
});

test('non-wizards and levels without a new cantrip reject spell picks', function () {
    $user = User::factory()->create();
    $cleric = caster($user, 'Cleric', 2, ['Guidance', 'Light', 'Sacred Flame'], 'Life Domain');

    Sanctum::actingAs($user);

    $this->postJson("/api/characters/{$cleric->id}/level-up", [
        'spellbook_spells' => [spellId('Aid'), spellId('Silence')],
        'cantrip_id' => spellId('Thaumaturgy'),
    ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['spellbook_spells', 'cantrip_id']);

    $this->postJson("/api/characters/{$cleric->id}/level-up", [])->assertOk()->assertJsonPath('data.level', 3);
});

test('sheet spells carry their level, school and description for their hover', function () {
    $user = User::factory()->create();
    $wizard = caster($user, 'Wizard', 3, ['Fire Bolt', 'Misty Step'], 'School of Evocation');

    Sanctum::actingAs($user);

    $spellcasting = $this->getJson("/api/characters/{$wizard->id}")->assertOk()->json('data.spellcasting');

    expect($spellcasting['cantrips_known'][0])->toMatchArray(['name' => 'Fire Bolt', 'level' => 0, 'school' => 'Evocation'])
        ->and($spellcasting['cantrips_known'][0]['description'])->not->toBeEmpty()
        ->and($spellcasting['spellbook'][0])->toMatchArray(['name' => 'Misty Step', 'level' => 2, 'school' => 'Conjuration']);
});

test('the sheet background lists the skills and tools it grants', function () {
    $user = User::factory()->create();
    $character = Character::factory()->create([
        'user_id' => $user->id,
        'background_id' => Background::query()->where('name', 'Criminal')->value('id'),
    ]);

    Sanctum::actingAs($user);

    // PHB Criminal: Deception and Stealth, thieves' tools (plus a gaming set choice).
    $this->getJson("/api/characters/{$character->id}")
        ->assertOk()
        ->assertJsonPath('data.background.skills', ['Deception', 'Stealth'])
        ->assertJsonPath('data.background.tools', ["Thieves' Tools"]);
});
