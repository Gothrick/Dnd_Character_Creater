<?php

namespace Database\Seeders;

use App\Models\Ability;
use Illuminate\Database\Seeder;

class AbilitySeeder extends Seeder
{
    /**
     * Seed the abilities table with D&D 5e ability scores.
     */
    public function run(): void
    {
        $abilities = [
            'Strength',
            'Dexterity',
            'Constitution',
            'Intelligence',
            'Wisdom',
            'Charisma',
        ];

        foreach ($abilities as $ability) {
            Ability::create(['name' => $ability]);
        }
    }
}
