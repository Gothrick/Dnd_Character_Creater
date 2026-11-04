<?php

namespace Database\Seeders;

use App\Models\Tool;
use Illuminate\Database\Seeder;

class ToolSeeder extends Seeder
{
    /**
     * Seed the tools table with the PHB fixed tools, gaming sets, musical
     * instruments, and artisan's tools.
     */
    public function run(): void
    {
        $tools = [
            // Fixed, single-named tools
            ['name' => "Thieves' Tools", 'category' => null],
            ['name' => 'Disguise Kit', 'category' => null],
            ['name' => 'Forgery Kit', 'category' => null],
            ['name' => 'Herbalism Kit', 'category' => null],
            ['name' => "Navigator's Tools", 'category' => null],

            // Gaming sets
            ['name' => 'Dice Set', 'category' => 'gaming_set'],
            ['name' => 'Playing Card Set', 'category' => 'gaming_set'],

            // Musical instruments
            ['name' => 'Bagpipes', 'category' => 'musical_instrument'],
            ['name' => 'Drum', 'category' => 'musical_instrument'],
            ['name' => 'Dulcimer', 'category' => 'musical_instrument'],
            ['name' => 'Flute', 'category' => 'musical_instrument'],
            ['name' => 'Lute', 'category' => 'musical_instrument'],
            ['name' => 'Lyre', 'category' => 'musical_instrument'],
            ['name' => 'Horn', 'category' => 'musical_instrument'],
            ['name' => 'Pan Flute', 'category' => 'musical_instrument'],
            ['name' => 'Shawm', 'category' => 'musical_instrument'],
            ['name' => 'Viol', 'category' => 'musical_instrument'],

            // Artisan's tools
            ['name' => "Alchemist's Supplies", 'category' => 'artisan_tools'],
            ['name' => "Brewer's Supplies", 'category' => 'artisan_tools'],
            ['name' => "Calligrapher's Supplies", 'category' => 'artisan_tools'],
            ['name' => "Carpenter's Tools", 'category' => 'artisan_tools'],
            ['name' => "Cartographer's Tools", 'category' => 'artisan_tools'],
            ['name' => "Cobbler's Tools", 'category' => 'artisan_tools'],
            ['name' => "Cook's Utensils", 'category' => 'artisan_tools'],
            ['name' => "Glassblower's Tools", 'category' => 'artisan_tools'],
            ['name' => "Jeweler's Tools", 'category' => 'artisan_tools'],
            ['name' => "Leatherworker's Tools", 'category' => 'artisan_tools'],
            ['name' => "Mason's Tools", 'category' => 'artisan_tools'],
            ['name' => "Painter's Supplies", 'category' => 'artisan_tools'],
            ['name' => "Potter's Tools", 'category' => 'artisan_tools'],
            ['name' => "Smith's Tools", 'category' => 'artisan_tools'],
            ['name' => "Tinker's Tools", 'category' => 'artisan_tools'],
            ['name' => "Weaver's Tools", 'category' => 'artisan_tools'],
            ['name' => "Woodcarver's Tools", 'category' => 'artisan_tools'],
        ];

        foreach ($tools as $tool) {
            Tool::updateOrCreate(['name' => $tool['name']], ['category' => $tool['category']]);
        }
    }
}
