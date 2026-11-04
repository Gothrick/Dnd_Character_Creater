<?php

namespace Database\Seeders;

use App\Models\Language;
use Illuminate\Database\Seeder;

class LanguageSeeder extends Seeder
{
    /**
     * Seed the languages table with the 16 PHB standard and exotic languages.
     */
    public function run(): void
    {
        $languages = [
            // Standard languages
            'Common', 'Dwarvish', 'Elvish', 'Giant', 'Gnomish', 'Goblin', 'Halfling', 'Orc',
            // Exotic languages
            'Abyssal', 'Celestial', 'Deep Speech', 'Draconic', 'Infernal', 'Primordial', 'Sylvan', 'Undercommon',
        ];

        foreach ($languages as $name) {
            Language::updateOrCreate(['name' => $name]);
        }
    }
}
