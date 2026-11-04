<?php

namespace Database\Seeders;

use App\Models\Feature;
use Illuminate\Database\Seeder;

class FeatureAffectedStatsSeeder extends Seeder
{
    /**
     * The character-sheet statistics each PHB feature changes, by feature
     * name. Stat keys:
     *
     * - `ability:<Ability>`, `saving_throw:<Ability>`, `skill:<Skill>`: one
     *   ability score, saving throw or skill;
     * - `abilities`, `saving_throws`: every ability score / saving throw;
     * - `skills:expertise`, `skills:race`: the character's expertise skills,
     *   or the skills granted by its race;
     * - `armor_class`, `initiative`, `passive_perception`, `speed`,
     *   `darkvision`, `hit_points`, `spellcasting`, `proficiencies`.
     *
     * Features with no effect on a displayed statistic (e.g. Sneak Attack,
     * Lucky) are left out.
     *
     * @var array<string, array<int, string>>
     */
    private const AFFECTED_STATS = [
        // Barbarian
        'Rage' => ['ability:Strength', 'saving_throw:Strength'],
        'Unarmored Defense' => ['armor_class', 'ability:Dexterity', 'ability:Constitution'],
        'Reckless Attack' => ['ability:Strength'],
        'Danger Sense' => ['saving_throw:Dexterity'],
        'Fast Movement' => ['speed'],
        // Fighter
        'Second Wind' => ['hit_points'],
        // Rogue
        'Expertise' => ['skills:expertise'],
        'Uncanny Dodge' => ['hit_points'],
        // Wizard and Cleric
        'Spellcasting' => ['spellcasting'],
        'Arcane Recovery' => ['spellcasting'],
        // Every class at level 4
        'Ability Score Improvement' => ['abilities'],
        // Races and subraces
        'Darkvision' => ['darkvision'],
        'Stonecunning' => ['skill:History'],
        'Dwarven Toughness' => ['hit_points'],
        'Dwarven Armor Training' => ['proficiencies'],
        'Elf Weapon Training' => ['proficiencies'],
        'Drow Weapon Training' => ['proficiencies'],
        'Mask of the Wild' => ['skill:Stealth'],
        'Naturally Stealthy' => ['skill:Stealth'],
        'Sunlight Sensitivity' => ['skill:Perception', 'passive_perception'],
        'Breath Weapon' => ['ability:Constitution'],
        'Gnome Cunning' => ['saving_throw:Intelligence', 'saving_throw:Wisdom', 'saving_throw:Charisma'],
        "Artificer's Lore" => ['skill:History'],
        'Tinker' => ['proficiencies'],
        'Skill Versatility' => ['skills:race'],
        'Relentless Endurance' => ['hit_points'],
    ];

    /**
     * Set `affected_stats` on the already-seeded features. Runs after every
     * seeder that creates features.
     */
    public function run(): void
    {
        foreach (self::AFFECTED_STATS as $featureName => $stats) {
            Feature::query()->where('name', $featureName)->update(['affected_stats' => json_encode($stats)]);
        }
    }
}
