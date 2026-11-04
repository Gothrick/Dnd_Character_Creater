<?php

namespace Database\Seeders;

use App\Models\Ability;
use App\Models\Feature;
use App\Models\Race;
use App\Models\Subrace;
use Illuminate\Database\Seeder;

class SubraceSeeder extends Seeder
{
    /**
     * Seed the subraces table (plus their ability bonuses and
     * subrace-specific features) for the races that have PHB subraces:
     * Dwarf, Elf, Halfling, and Gnome. Human, Dragonborn, Half-Elf,
     * Half-Orc, and Tiefling have no subraces.
     */
    public function run(): void
    {
        $races = Race::all()->keyBy('name');
        $abilities = Ability::all()->keyBy('name');

        foreach ($this->subraces() as $raceName => $subraces) {
            $race = $races[$raceName];

            foreach ($subraces as $data) {
                $subrace = Subrace::updateOrCreate(
                    ['race_id' => $race->id, 'name' => $data['name']],
                    [
                        'speed_override' => $data['speed_override'] ?? null,
                        'darkvision_override' => $data['darkvision_override'] ?? null,
                        'grants_wizard_cantrip' => $data['grants_wizard_cantrip'] ?? false,
                        'extra_language_choice_count' => $data['extra_language_choice_count'] ?? 0,
                    ],
                );

                $subrace->abilityBonuses()->sync(
                    collect($data['ability_bonuses'])
                        ->mapWithKeys(fn (int $bonus, string $abilityName) => [
                            $abilities[$abilityName]->id => ['bonus_value' => $bonus],
                        ])
                        ->all(),
                );

                $featureIds = collect($data['features'] ?? [])
                    ->map(function (array $featureData) {
                        $feature = Feature::firstOrCreate(
                            ['name' => $featureData['name']],
                            ['description' => $featureData['description']],
                        );

                        return $feature->id;
                    })
                    ->all();

                $subrace->features()->sync($featureIds);
            }
        }
    }

    /**
     * @return array<string, array<int, array{
     *     name: string,
     *     ability_bonuses: array<string, int>,
     *     features?: array<int, array{name: string, description: string}>,
     *     speed_override?: int,
     *     darkvision_override?: int,
     *     grants_wizard_cantrip?: bool,
     *     extra_language_choice_count?: int,
     * }>>
     */
    private function subraces(): array
    {
        return [
            'Dwarf' => [
                [
                    'name' => 'Hill Dwarf',
                    'ability_bonuses' => ['Wisdom' => 1],
                    'features' => [
                        [
                            'name' => 'Dwarven Toughness',
                            'description' => 'Your hit point maximum increases by 1, and it increases by 1 every time you gain a level.',
                        ],
                    ],
                ],
                [
                    'name' => 'Mountain Dwarf',
                    'ability_bonuses' => ['Strength' => 2],
                    'features' => [
                        [
                            'name' => 'Dwarven Armor Training',
                            'description' => 'You have proficiency with light and medium armor.',
                        ],
                    ],
                ],
            ],
            'Elf' => [
                [
                    'name' => 'High Elf',
                    'ability_bonuses' => ['Intelligence' => 1],
                    'grants_wizard_cantrip' => true,
                    'extra_language_choice_count' => 1,
                    'features' => [
                        [
                            'name' => 'Elf Weapon Training',
                            'description' => 'You have proficiency with the longsword, shortsword, shortbow, and longbow.',
                        ],
                    ],
                ],
                [
                    'name' => 'Wood Elf',
                    'ability_bonuses' => ['Wisdom' => 1],
                    'speed_override' => 35,
                    'features' => [
                        [
                            'name' => 'Elf Weapon Training',
                            'description' => 'You have proficiency with the longsword, shortsword, shortbow, and longbow.',
                        ],
                        [
                            'name' => 'Mask of the Wild',
                            'description' => 'You can attempt to hide even when you are only lightly obscured by foliage, heavy rain, falling snow, mist, and other natural phenomena.',
                        ],
                    ],
                ],
                [
                    'name' => 'Drow',
                    'ability_bonuses' => ['Charisma' => 1],
                    'darkvision_override' => 120,
                    'features' => [
                        [
                            'name' => 'Drow Magic',
                            'description' => 'You know the dancing lights cantrip. When you reach 3rd level, you can cast faerie fire once per long rest. When you reach 5th level, you can also cast darkness once per long rest. Charisma is your spellcasting ability for these spells.',
                        ],
                        [
                            'name' => 'Drow Weapon Training',
                            'description' => 'You have proficiency with rapiers, shortswords, and hand crossbows.',
                        ],
                        [
                            'name' => 'Sunlight Sensitivity',
                            'description' => 'You have disadvantage on attack rolls and on Wisdom (Perception) checks that rely on sight when you, the target of your attack, or whatever you are trying to perceive is in direct sunlight.',
                        ],
                    ],
                ],
            ],
            'Halfling' => [
                [
                    'name' => 'Lightfoot Halfling',
                    'ability_bonuses' => ['Charisma' => 1],
                    'features' => [
                        [
                            'name' => 'Naturally Stealthy',
                            'description' => 'You can attempt to hide even when you are obscured only by a creature that is at least one size larger than you.',
                        ],
                    ],
                ],
                [
                    'name' => 'Stout Halfling',
                    'ability_bonuses' => ['Constitution' => 1],
                    'features' => [
                        [
                            'name' => 'Stout Resilience',
                            'description' => 'You have advantage on saving throws against poison, and you have resistance against poison damage.',
                        ],
                    ],
                ],
            ],
            'Gnome' => [
                [
                    'name' => 'Forest Gnome',
                    'ability_bonuses' => ['Dexterity' => 1],
                    'features' => [
                        [
                            'name' => 'Natural Illusionist',
                            'description' => 'You know the minor illusion cantrip. Intelligence is your spellcasting ability for it.',
                        ],
                        [
                            'name' => 'Speak with Small Beasts',
                            'description' => 'Through sound and gesture, you can communicate simple ideas with Small or smaller beasts.',
                        ],
                    ],
                ],
                [
                    'name' => 'Rock Gnome',
                    'ability_bonuses' => ['Constitution' => 1],
                    'features' => [
                        [
                            'name' => "Artificer's Lore",
                            'description' => 'Whenever you make an Intelligence (History) check related to magic items, alchemical objects, or technological devices, you can add twice your proficiency bonus, instead of any proficiency bonus you normally apply.',
                        ],
                        [
                            'name' => 'Tinker',
                            'description' => "You have proficiency with artisan's tools (tinker's tools). Using those tools, you can spend 1 hour and 10 gp worth of materials to construct a Tiny clockwork device of your choice.",
                        ],
                    ],
                ],
            ],
        ];
    }
}
