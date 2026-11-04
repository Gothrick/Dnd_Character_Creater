<?php

namespace Database\Seeders;

use App\Models\Ability;
use App\Models\CharacterClass;
use App\Models\Skill;
use App\Models\Subclass;
use Illuminate\Database\Seeder;

class CharacterClassSeeder extends Seeder
{
    /**
     * Seed the classes, subclasses, saving throws, class skills,
     * armor/weapon proficiency summaries, and spellcasting rules attributes
     * with D&D 5e data. The weapon proficiencies themselves (used to flag
     * non-proficient weapons) are seeded by WeaponProficiencySeeder.
     */
    public function run(): void
    {
        $abilities = Ability::all()->keyBy('name');
        $skills = Skill::all()->keyBy('name');

        $classes = [
            'Barbarian' => [
                'hit_die' => 'd12',
                'armor_proficiencies' => 'Light armor, medium armor, shields',
                'weapon_proficiencies' => 'Simple weapons, martial weapons',
                'saving_throws' => ['Strength', 'Constitution'],
                'skills' => ['Animal Handling', 'Athletics', 'Intimidation', 'Nature', 'Perception', 'Survival'],
                'skill_choice_count' => 2,
                'subclasses' => ['Path of the Berserker', 'Path of the Totem Warrior'],
            ],
            'Cleric' => [
                'hit_die' => 'd8',
                'armor_proficiencies' => 'Light armor, medium armor, shields',
                'weapon_proficiencies' => 'Simple weapons',
                'saving_throws' => ['Wisdom', 'Charisma'],
                'skills' => ['History', 'Insight', 'Medicine', 'Persuasion', 'Religion'],
                'skill_choice_count' => 2,
                'spellcasting_ability' => 'Wisdom',
                'cantrips_known_at_creation' => 3,
                'spell_slots_level_1' => 2,
                // Only Life Domain is offered at character creation; the
                // other domains exist in reference data for future levels.
                'subclasses' => ['Knowledge Domain', 'Life Domain', 'Light Domain', 'Nature Domain', 'Tempest Domain', 'Trickery Domain', 'War Domain'],
                'subclasses_available_at_creation' => ['Life Domain'],
            ],
            'Fighter' => [
                'hit_die' => 'd10',
                'armor_proficiencies' => 'All armor, shields',
                'weapon_proficiencies' => 'Simple weapons, martial weapons',
                'saving_throws' => ['Strength', 'Constitution'],
                'skills' => ['Acrobatics', 'Animal Handling', 'Athletics', 'History', 'Insight', 'Intimidation', 'Perception', 'Survival'],
                'skill_choice_count' => 2,
                'has_fighting_style_choice' => true,
                'subclasses' => ['Champion', 'Battle Master', 'Eldritch Knight'],
            ],
            'Rogue' => [
                'hit_die' => 'd8',
                'armor_proficiencies' => 'Light armor',
                'weapon_proficiencies' => 'Simple weapons, hand crossbows, longswords, rapiers, shortswords',
                'saving_throws' => ['Dexterity', 'Intelligence'],
                'skills' => ['Acrobatics', 'Athletics', 'Deception', 'Insight', 'Intimidation', 'Investigation', 'Perception', 'Performance', 'Persuasion', 'Sleight of Hand', 'Stealth'],
                'skill_choice_count' => 4,
                'has_expertise_choice' => true,
                'expertise_choice_count' => 2,
                'subclasses' => ['Thief', 'Assassin', 'Arcane Trickster'],
            ],
            'Wizard' => [
                'hit_die' => 'd6',
                'weapon_proficiencies' => 'Daggers, darts, slings, quarterstaffs, light crossbows',
                'saving_throws' => ['Intelligence', 'Wisdom'],
                'skills' => ['Arcana', 'History', 'Insight', 'Investigation', 'Medicine', 'Religion'],
                'skill_choice_count' => 2,
                'spellcasting_ability' => 'Intelligence',
                'cantrips_known_at_creation' => 3,
                'spellbook_spells_at_creation' => 6,
                'spell_slots_level_1' => 2,
                'subclasses' => ['School of Abjuration', 'School of Conjuration', 'School of Divination', 'School of Enchantment', 'School of Evocation', 'School of Illusion', 'School of Necromancy', 'School of Transmutation'],
            ],
        ];

        foreach ($classes as $className => $data) {
            $class = CharacterClass::updateOrCreate(
                ['name' => $className],
                [
                    'hit_die' => $data['hit_die'],
                    'armor_proficiencies' => $data['armor_proficiencies'] ?? null,
                    'weapon_proficiencies' => $data['weapon_proficiencies'],
                    'skill_choice_count' => $data['skill_choice_count'],
                    'spellcasting_ability_id' => isset($data['spellcasting_ability'])
                        ? $abilities[$data['spellcasting_ability']]->id
                        : null,
                    'cantrips_known_at_creation' => $data['cantrips_known_at_creation'] ?? 0,
                    'spellbook_spells_at_creation' => $data['spellbook_spells_at_creation'] ?? 0,
                    'spell_slots_level_1' => $data['spell_slots_level_1'] ?? 0,
                    'has_fighting_style_choice' => $data['has_fighting_style_choice'] ?? false,
                    'has_expertise_choice' => $data['has_expertise_choice'] ?? false,
                    'expertise_choice_count' => $data['expertise_choice_count'] ?? 0,
                ],
            );

            $savingThrowIds = collect($data['saving_throws'])
                ->map(fn (string $name) => $abilities[$name]->id)
                ->all();
            $class->savingThrows()->sync($savingThrowIds);

            $skillIds = collect($data['skills'])
                ->map(fn (string $name) => $skills[$name]->id)
                ->all();
            $class->skills()->sync($skillIds);

            $availableSubclasses = $data['subclasses_available_at_creation'] ?? null;

            foreach ($data['subclasses'] as $subclassName) {
                Subclass::updateOrCreate(
                    ['class_id' => $class->id, 'name' => $subclassName],
                    [
                        'available_at_creation' => $availableSubclasses === null
                            || in_array($subclassName, $availableSubclasses, true),
                    ],
                );
            }
        }
    }
}
