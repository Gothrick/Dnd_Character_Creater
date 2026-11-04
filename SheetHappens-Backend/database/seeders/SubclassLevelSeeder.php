<?php

namespace Database\Seeders;

use App\Models\CharacterClass;
use Illuminate\Database\Seeder;

class SubclassLevelSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $levels = [
            'Cleric' => 1,
            'Wizard' => 2,
            'Barbarian' => 3,
            'Fighter' => 3,
            'Rogue' => 3,
        ];

        foreach ($levels as $className => $level) {
            CharacterClass::query()
                ->where('name', $className)
                ->update(['subclass_level' => $level]);
        }
    }
}
