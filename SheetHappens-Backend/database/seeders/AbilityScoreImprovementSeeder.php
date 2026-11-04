<?php

namespace Database\Seeders;

use App\Models\CharacterClass;
use App\Models\Feature;
use Illuminate\Database\Seeder;

class AbilityScoreImprovementSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $feature = Feature::firstOrCreate(
            ['name' => 'Ability Score Improvement'],
            ['description' => 'You can increase one ability score of your choice by 2, or two ability scores of your choice by 1 each. You can\'t increase an ability score above 20 using this feature.'],
        );

        $classes = CharacterClass::query()
            ->whereIn('name', ['Barbarian', 'Cleric', 'Fighter', 'Rogue', 'Wizard'])
            ->get();

        foreach ($classes as $class) {
            $class->features()->syncWithoutDetaching([
                $feature->id => ['level_required' => 4, 'grants_asi' => true],
            ]);
        }
    }
}
