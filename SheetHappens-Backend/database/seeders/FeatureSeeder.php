<?php

namespace Database\Seeders;

use App\Models\CharacterClass;
use App\Models\Feature;
use App\Models\Race;
use Illuminate\Database\Seeder;

class FeatureSeeder extends Seeder
{
    /**
     * Seed the features table with D&D 5e class and race features (levels 1-5).
     */
    public function run(): void
    {
        $this->seedRaceFeatures();
        $this->seedClassFeatures();
    }

    private function seedRaceFeatures(): void
    {
        $races = Race::all()->keyBy('name');

        $raceFeatures = [
            'Dwarf' => [
                'Darkvision' => 'You can see in dim light within 60 feet of you as if it were bright light.',
                'Dwarven Resilience' => 'You have advantage on saving throws against poison.',
                'Stonecunning' => 'You have proficiency with History checks related to stonework.',
                'Dwarven Combat Training' => 'You have proficiency with the battleaxe, handaxe, light hammer, and warhammer.',
            ],
            'Elf' => [
                'Darkvision' => 'You can see in dim light within 60 feet of you as if it were bright light.',
                'Fey Ancestry' => 'You have advantage on saving throws against being charmed.',
                'Trance' => 'Elves do not need to sleep. Instead, they meditate deeply for 4 hours a day.',
            ],
            'Halfling' => [
                'Lucky' => 'When you roll a 1 on an attack roll, ability check, or saving throw, you can reroll.',
                'Brave' => 'You have advantage on saving throws against being frightened.',
                'Halfling Nimbleness' => 'You can move through the space of any creature that is of a size larger than yours.',
            ],
            'Dragonborn' => [
                'Breath Weapon' => 'You can use your action to exhale destructive energy.',
                'Damage Resistance' => 'You have resistance to the damage type associated with your draconic ancestry.',
            ],
            'Gnome' => [
                'Darkvision' => 'You can see in dim light within 60 feet of you as if it were bright light.',
                'Gnome Cunning' => 'You have advantage on Intelligence, Wisdom, and Charisma saving throws against magic.',
            ],
            'Half-Elf' => [
                'Darkvision' => 'You can see in dim light within 60 feet of you as if it were bright light.',
                'Fey Ancestry' => 'You have advantage on saving throws against being charmed.',
                'Skill Versatility' => 'You gain proficiency in two skills of your choice.',
            ],
            'Half-Orc' => [
                'Darkvision' => 'You can see in dim light within 60 feet of you as if it were bright light.',
                'Relentless Endurance' => 'When you are reduced to 0 hit points, you can drop to 1 hit point instead.',
                'Savage Attacks' => 'When you score a critical hit, you can roll one extra damage die.',
            ],
            'Tiefling' => [
                'Darkvision' => 'You can see in dim light within 60 feet of you as if it were bright light.',
                'Hellish Resistance' => 'You have resistance to fire damage.',
                'Infernal Legacy' => 'You know the thaumaturgy cantrip.',
            ],
        ];

        foreach ($raceFeatures as $raceName => $features) {
            $race = $races[$raceName];

            foreach ($features as $featureName => $description) {
                $feature = Feature::firstOrCreate(
                    ['name' => $featureName],
                    ['description' => $description],
                );
                $race->features()->attach($feature->id);
            }
        }
    }

    private function seedClassFeatures(): void
    {
        $classes = CharacterClass::all()->keyBy('name');

        $classFeatures = [
            'Barbarian' => [
                ['name' => 'Rage', 'description' => 'In battle, you fight with primal ferocity. On your turn, you can enter a rage as a bonus action.', 'level_required' => 1],
                ['name' => 'Unarmored Defense', 'description' => 'While not wearing armor, your AC equals 10 + Dexterity modifier + Constitution modifier.', 'level_required' => 1],
                ['name' => 'Reckless Attack', 'description' => 'You can throw aside all concern for defense to attack with fierce desperation.', 'level_required' => 2],
                ['name' => 'Danger Sense', 'description' => 'You have advantage on Dexterity saving throws against effects you can see.', 'level_required' => 2],
                ['name' => 'Extra Attack', 'description' => 'You can attack twice, instead of once, whenever you take the Attack action.', 'level_required' => 5],
                ['name' => 'Fast Movement', 'description' => 'Your speed increases by 10 feet while you are not wearing heavy armor.', 'level_required' => 5],
            ],
            'Fighter' => [
                ['name' => 'Fighting Style', 'description' => 'You adopt a particular style of fighting as your specialty.', 'level_required' => 1],
                ['name' => 'Second Wind', 'description' => 'You have a limited well of stamina that you can draw on to recover from wounds.', 'level_required' => 1],
                ['name' => 'Action Surge', 'description' => 'You can push yourself beyond your normal limits for a moment.', 'level_required' => 2],
                ['name' => 'Extra Attack', 'description' => 'You can attack twice, instead of once, whenever you take the Attack action.', 'level_required' => 5],
            ],
            'Rogue' => [
                ['name' => 'Expertise', 'description' => 'Choose two of your skill proficiencies. Your proficiency bonus is doubled for those skills.', 'level_required' => 1],
                ['name' => 'Sneak Attack', 'description' => 'You know how to strike subtly and exploit a foe\'s distraction.', 'level_required' => 1],
                ['name' => 'Cunning Action', 'description' => 'You can take a bonus action to Dash, Disengage, or Hide.', 'level_required' => 2],
                ['name' => 'Uncanny Dodge', 'description' => 'When an attacker you can see hits you, you can halve the attack\'s damage.', 'level_required' => 5],
            ],
            'Wizard' => [
                ['name' => 'Arcane Recovery', 'description' => 'You can regain some of your magical energy by studying your spellbook.', 'level_required' => 1],
                ['name' => 'Spellcasting', 'description' => 'As a student of arcane magic, you have a spellbook containing spells.', 'level_required' => 1],
            ],
            'Cleric' => [
                ['name' => 'Spellcasting', 'description' => 'As a conduit for divine power, you can cast cleric spells.', 'level_required' => 1],
                ['name' => 'Channel Divinity', 'description' => 'You gain the ability to channel divine energy directly from your deity.', 'level_required' => 2],
                ['name' => 'Destroy Undead', 'description' => 'When an undead fails its saving throw against Turn Undead, it is instantly destroyed.', 'level_required' => 5],
            ],
        ];

        foreach ($classFeatures as $className => $features) {
            $class = $classes[$className];

            foreach ($features as $featureData) {
                $feature = Feature::firstOrCreate(
                    ['name' => $featureData['name']],
                    ['description' => $featureData['description']],
                );
                $class->features()->attach($feature->id, [
                    'level_required' => $featureData['level_required'],
                ]);
            }
        }
    }
}
