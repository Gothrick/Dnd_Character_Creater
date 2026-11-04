<?php

use App\Support\CharacterCalculator;

test('ability modifier follows the PHB table', function (int $score, int $modifier) {
    expect(CharacterCalculator::abilityModifier($score))->toBe($modifier);
})->with([
    [1, -5],
    [8, -1],
    [9, -1],
    [10, 0],
    [11, 0],
    [12, 1],
    [15, 2],
    [16, 3],
    [20, 5],
]);

test('proficiency bonus is +2 for levels 1-4 and +3 at level 5', function (int $level, int $bonus) {
    expect(CharacterCalculator::proficiencyBonus($level))->toBe($bonus);
})->with([
    [1, 2],
    [2, 2],
    [3, 2],
    [4, 2],
    [5, 3],
]);

test('unarmored AC is 10 + DEX by default', function () {
    expect(CharacterCalculator::unarmoredArmorClass(dexterityModifier: 2, constitutionModifier: 1, hasUnarmoredDefense: false))
        ->toBe(12);
});

test('unarmored AC adds CON for Unarmored Defense', function () {
    expect(CharacterCalculator::unarmoredArmorClass(dexterityModifier: 2, constitutionModifier: 1, hasUnarmoredDefense: true))
        ->toBe(13);
});

test('passive perception is 10 + the Perception skill modifier', function () {
    expect(CharacterCalculator::passivePerception(3))->toBe(13);
});

test('skill modifier ignores proficiency bonus when not proficient', function () {
    expect(CharacterCalculator::skillModifier(abilityModifier: 2, proficiencyBonus: 2, isProficient: false, hasExpertise: false))
        ->toBe(2);
});

test('skill modifier adds proficiency bonus once when proficient', function () {
    expect(CharacterCalculator::skillModifier(abilityModifier: 2, proficiencyBonus: 2, isProficient: true, hasExpertise: false))
        ->toBe(4);
});

test('skill modifier doubles proficiency bonus with expertise', function () {
    expect(CharacterCalculator::skillModifier(abilityModifier: 2, proficiencyBonus: 2, isProficient: true, hasExpertise: true))
        ->toBe(6);
});

test('spell save DC is 8 + proficiency + spellcasting modifier', function () {
    expect(CharacterCalculator::spellSaveDc(proficiencyBonus: 2, spellcastingAbilityModifier: 3))->toBe(13);
});

test('spell attack bonus is proficiency + spellcasting modifier', function () {
    expect(CharacterCalculator::spellAttackBonus(proficiencyBonus: 2, spellcastingAbilityModifier: 3))->toBe(5);
});

test('prepared spell count is spellcasting modifier + level, minimum 1', function (int $modifier, int $level, int $expected) {
    expect(CharacterCalculator::preparedSpellCount($modifier, $level))->toBe($expected);
})->with([
    // Level 1: modifier + 1.
    [3, 1, 4],
    [0, 1, 1],
    [-1, 1, 1],
    [-4, 1, 1],
    // Higher levels add the level, not 1.
    [3, 3, 6],
    [2, 5, 7],
    [-1, 4, 3],
]);

test('full-caster spell slots follow the PHB table for levels 1 to 5', function (int $level, array $slots) {
    expect(CharacterCalculator::spellSlots($level))->toBe($slots);
})->with([
    [1, [1 => 2]],
    [2, [1 => 3]],
    [3, [1 => 4, 2 => 2]],
    [4, [1 => 4, 2 => 3]],
    [5, [1 => 4, 2 => 3, 3 => 2]],
]);

test('the highest castable spell level is 1, then 2 from level 3, then 3 at level 5', function (int $level, int $spellLevel) {
    expect(CharacterCalculator::maxSpellLevel($level))->toBe($spellLevel);
})->with([[1, 1], [2, 1], [3, 2], [4, 2], [5, 3]]);

test('clerics and wizards know 3 cantrips, then 4 from level 4', function (int $level, int $cantrips) {
    expect(CharacterCalculator::cantripsKnown($level))->toBe($cantrips);
})->with([[1, 3], [2, 3], [3, 3], [4, 4], [5, 4]]);

test('breath weapon save DC is 8 + proficiency + CON modifier', function () {
    expect(CharacterCalculator::breathWeaponSaveDc(proficiencyBonus: 2, constitutionModifier: 1))->toBe(11);
});

test('point buy cost table matches the PHB', function () {
    expect(CharacterCalculator::pointBuyCostTable())->toBe([
        8 => 0, 9 => 1, 10 => 2, 11 => 3, 12 => 4, 13 => 5, 14 => 7, 15 => 9,
    ]);
});

test('hit die faces are read from the stored die', function (string $hitDie, int $faces) {
    expect(CharacterCalculator::hitDieFaces($hitDie))->toBe($faces);
})->with([
    ['d6', 6],
    ['d8', 8],
    ['d10', 10],
    ['d12', 12],
]);

test('max hit points use the full die at level 1 and the fixed value after', function (int $faces, int $constitutionModifier, int $level, int $bonusPerLevel, int $maxHitPoints) {
    expect(CharacterCalculator::maxHitPoints($faces, $constitutionModifier, $level, $bonusPerLevel))->toBe($maxHitPoints);
})->with([
    'barbarian level 1, CON +2' => [12, 2, 1, 0, 14],
    'barbarian level 5, CON +2' => [12, 2, 5, 0, 50],
    'wizard level 3, CON +0' => [6, 0, 3, 0, 14],
    'fighter level 2, CON -1' => [10, -1, 2, 0, 14],
    'hill dwarf cleric level 2, CON +3' => [8, 3, 2, 1, 21],
]);

test('each level grants at least 1 hit point', function () {
    // d6 with CON -5: level 1 = max(1, 1) = 1, later levels max(1, -1) = 1.
    expect(CharacterCalculator::maxHitPoints(6, -5, 3))->toBe(3);
});
