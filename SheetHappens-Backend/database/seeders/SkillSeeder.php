<?php

namespace Database\Seeders;

use App\Models\Ability;
use App\Models\Skill;
use Illuminate\Database\Seeder;

class SkillSeeder extends Seeder
{
    /**
     * Seed the skills table with D&D 5e skills.
     */
    public function run(): void
    {
        $skills = [
            'Acrobatics' => 'Dexterity',
            'Animal Handling' => 'Wisdom',
            'Arcana' => 'Intelligence',
            'Athletics' => 'Strength',
            'Deception' => 'Charisma',
            'History' => 'Intelligence',
            'Insight' => 'Wisdom',
            'Intimidation' => 'Charisma',
            'Investigation' => 'Intelligence',
            'Medicine' => 'Wisdom',
            'Nature' => 'Intelligence',
            'Perception' => 'Wisdom',
            'Performance' => 'Charisma',
            'Persuasion' => 'Charisma',
            'Religion' => 'Intelligence',
            'Sleight of Hand' => 'Dexterity',
            'Stealth' => 'Dexterity',
            'Survival' => 'Wisdom',
        ];

        $abilities = Ability::all()->keyBy('name');

        foreach ($skills as $skillName => $abilityName) {
            Skill::create([
                'name' => $skillName,
                'ability_id' => $abilities[$abilityName]->id,
            ]);
        }
    }
}
