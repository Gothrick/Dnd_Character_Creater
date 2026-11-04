<?php

namespace App\Support;

/**
 * Pure PHB derived-value formulas, used by CharacterResource so nothing
 * derived is stored on the character itself.
 */
final class CharacterCalculator
{
    public static function abilityModifier(int $score): int
    {
        return (int) floor(($score - 10) / 2);
    }

    public static function proficiencyBonus(int $level): int
    {
        return (int) ceil($level / 4) + 1;
    }

    /**
     * Unarmored AC: 10 + DEX, or 10 + DEX + CON for classes with Unarmored
     * Defense (Barbarian).
     */
    public static function unarmoredArmorClass(int $dexterityModifier, int $constitutionModifier, bool $hasUnarmoredDefense): int
    {
        $armorClass = 10 + $dexterityModifier;

        if ($hasUnarmoredDefense) {
            $armorClass += $constitutionModifier;
        }

        return $armorClass;
    }

    public static function passivePerception(int $perceptionSkillModifier): int
    {
        return 10 + $perceptionSkillModifier;
    }

    public static function skillModifier(int $abilityModifier, int $proficiencyBonus, bool $isProficient, bool $hasExpertise): int
    {
        if (! $isProficient) {
            return $abilityModifier;
        }

        return $abilityModifier + $proficiencyBonus * ($hasExpertise ? 2 : 1);
    }

    public static function spellSaveDc(int $proficiencyBonus, int $spellcastingAbilityModifier): int
    {
        return 8 + $proficiencyBonus + $spellcastingAbilityModifier;
    }

    public static function spellAttackBonus(int $proficiencyBonus, int $spellcastingAbilityModifier): int
    {
        return $proficiencyBonus + $spellcastingAbilityModifier;
    }

    /**
     * Number of spells a Cleric/Wizard can prepare: casting ability
     * modifier + class level, minimum 1 (PHB, "Preparing and Casting
     * Spells" in each class).
     */
    public static function preparedSpellCount(int $spellcastingAbilityModifier, int $level): int
    {
        return max(1, $spellcastingAbilityModifier + $level);
    }

    /**
     * Spell slots per spell level for a full caster (Cleric, Wizard) at a
     * character level from 1 to 5, from the PHB class tables.
     *
     * @return non-empty-array<int, int> spell level => slots (always at least 1st level)
     */
    public static function spellSlots(int $level): array
    {
        return match (true) {
            $level >= 5 => [1 => 4, 2 => 3, 3 => 2],
            $level === 4 => [1 => 4, 2 => 3],
            $level === 3 => [1 => 4, 2 => 2],
            $level === 2 => [1 => 3],
            default => [1 => 2],
        };
    }

    /**
     * Highest spell level a full caster can cast at a character level.
     */
    public static function maxSpellLevel(int $level): int
    {
        return max(array_keys(self::spellSlots($level)));
    }

    /**
     * Cantrips a Cleric or Wizard knows at a character level: 3, then 4
     * from level 4 (both PHB class tables agree up to level 5).
     */
    public static function cantripsKnown(int $level): int
    {
        return $level >= 4 ? 4 : 3;
    }

    /**
     * Breath weapon save DC for a Dragonborn: 8 + proficiency + CON modifier.
     */
    public static function breathWeaponSaveDc(int $proficiencyBonus, int $constitutionModifier): int
    {
        return 8 + $proficiencyBonus + $constitutionModifier;
    }

    /**
     * Number of faces of a hit die stored as "d12", "d8", etc.
     */
    public static function hitDieFaces(string $hitDie): int
    {
        return (int) ltrim($hitDie, 'dD');
    }

    /**
     * Maximum hit points with the PHB's fixed per-level value: the full hit
     * die at 1st level, then (die / 2 + 1) for every level after, each level
     * adding the Constitution modifier and any per-level racial bonus (Hill
     * Dwarf's Dwarven Toughness). A level never grants less than 1 hit point,
     * so a very low Constitution can't produce a zero or negative maximum.
     */
    public static function maxHitPoints(int $hitDieFaces, int $constitutionModifier, int $level, int $bonusPerLevel = 0): int
    {
        $firstLevel = max(1, $hitDieFaces + $constitutionModifier + $bonusPerLevel);
        $laterLevel = max(1, intdiv($hitDieFaces, 2) + 1 + $constitutionModifier + $bonusPerLevel);

        return $firstLevel + $laterLevel * (max(1, $level) - 1);
    }

    /**
     * PHB point buy cost for a base score of 8-15.
     *
     * @return array<int, int>
     */
    public static function pointBuyCostTable(): array
    {
        return [8 => 0, 9 => 1, 10 => 2, 11 => 3, 12 => 4, 13 => 5, 14 => 7, 15 => 9];
    }
}
