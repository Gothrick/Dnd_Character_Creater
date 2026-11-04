<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        /*
         * Keep this order aligned with the foreign-key dependencies:
         * abilities are required by races and skills; languages are
         * required by races (fixed race_language grants); classes require
         * both abilities and skills; tools are required by backgrounds;
         * subraces require races, abilities, and features; spells require
         * classes. Features are attached after all of them. Weapon
         * proficiencies need classes, races, subraces and weapons.
         */
        $this->call([
            AbilitySeeder::class,
            LanguageSeeder::class,
            RaceSeeder::class,
            SkillSeeder::class,
            CharacterClassSeeder::class,
            ToolSeeder::class,
            DraconicAncestrySeeder::class,
            FightingStyleSeeder::class,
            SubraceSeeder::class,
            BackgroundSeeder::class,
            SpellSeeder::class,
            FeatureSeeder::class,
            WeaponSeeder::class,
            WeaponProficiencySeeder::class,
            AbilityScoreImprovementSeeder::class,
            SubclassLevelSeeder::class,
            FeatureAffectedStatsSeeder::class,
        ]);

        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);
    }
}
