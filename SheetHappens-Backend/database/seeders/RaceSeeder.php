<?php

namespace Database\Seeders;

use App\Models\Ability;
use App\Models\Language;
use App\Models\Race;
use Illuminate\Database\Seeder;

class RaceSeeder extends Seeder
{
    /**
     * Seed the races table with D&D 5e races, their ability bonuses, PHB
     * rules attributes (speed, size, darkvision, creation choice counts),
     * and fixed language grants.
     */
    public function run(): void
    {
        $races = [
            'Dwarf' => [
                'ability_bonuses' => ['Constitution' => 2],
                'speed' => 25,
                'size' => 'Medium',
                'darkvision_range' => 60,
                'languages' => ['Common', 'Dwarvish'],
            ],
            'Elf' => [
                'ability_bonuses' => ['Dexterity' => 2],
                'speed' => 30,
                'size' => 'Medium',
                'darkvision_range' => 60,
                'languages' => ['Common', 'Elvish'],
            ],
            'Halfling' => [
                'ability_bonuses' => ['Dexterity' => 2],
                'speed' => 25,
                'size' => 'Small',
                'darkvision_range' => null,
                'languages' => ['Common', 'Halfling'],
            ],
            'Human' => [
                'ability_bonuses' => [
                    'Strength' => 1, 'Dexterity' => 1, 'Constitution' => 1,
                    'Intelligence' => 1, 'Wisdom' => 1, 'Charisma' => 1,
                ],
                'speed' => 30,
                'size' => 'Medium',
                'darkvision_range' => null,
                'extra_language_choice_count' => 1,
                'languages' => ['Common'],
            ],
            'Dragonborn' => [
                'ability_bonuses' => ['Strength' => 2, 'Charisma' => 1],
                'speed' => 30,
                'size' => 'Medium',
                'darkvision_range' => null,
                'has_draconic_ancestry_choice' => true,
                'languages' => ['Common', 'Draconic'],
            ],
            'Gnome' => [
                'ability_bonuses' => ['Intelligence' => 2],
                'speed' => 25,
                'size' => 'Small',
                'darkvision_range' => 60,
                'languages' => ['Common', 'Gnomish'],
            ],
            'Half-Elf' => [
                'ability_bonuses' => ['Charisma' => 2],
                'speed' => 30,
                'size' => 'Medium',
                'darkvision_range' => 60,
                'extra_skill_choice_count' => 2,
                'extra_language_choice_count' => 1,
                'extra_ability_choice_count' => 2,
                'extra_ability_choice_amount' => 1,
                'languages' => ['Common', 'Elvish'],
            ],
            'Half-Orc' => [
                'ability_bonuses' => ['Strength' => 2, 'Constitution' => 1],
                'speed' => 30,
                'size' => 'Medium',
                'darkvision_range' => 60,
                'languages' => ['Common', 'Orc'],
            ],
            'Tiefling' => [
                'ability_bonuses' => ['Intelligence' => 1, 'Charisma' => 2],
                'speed' => 30,
                'size' => 'Medium',
                'darkvision_range' => 60,
                'languages' => ['Common', 'Infernal'],
            ],
        ];

        $abilities = Ability::all()->keyBy('name');
        $languages = Language::all()->keyBy('name');

        foreach ($races as $raceName => $data) {
            $race = Race::updateOrCreate(
                ['name' => $raceName],
                [
                    'speed' => $data['speed'],
                    'size' => $data['size'],
                    'darkvision_range' => $data['darkvision_range'],
                    'extra_skill_choice_count' => $data['extra_skill_choice_count'] ?? 0,
                    'extra_language_choice_count' => $data['extra_language_choice_count'] ?? 0,
                    'extra_ability_choice_count' => $data['extra_ability_choice_count'] ?? 0,
                    'extra_ability_choice_amount' => $data['extra_ability_choice_amount'] ?? 0,
                    'has_draconic_ancestry_choice' => $data['has_draconic_ancestry_choice'] ?? false,
                ],
            );

            $race->abilityBonuses()->sync(
                collect($data['ability_bonuses'])
                    ->mapWithKeys(fn (int $bonus, string $abilityName) => [
                        $abilities[$abilityName]->id => ['bonus_value' => $bonus],
                    ])
                    ->all(),
            );

            $race->languages()->sync(
                collect($data['languages'])->map(fn (string $name) => $languages[$name]->id)->all(),
            );
        }
    }
}
