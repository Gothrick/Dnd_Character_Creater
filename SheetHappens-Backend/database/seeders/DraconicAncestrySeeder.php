<?php

namespace Database\Seeders;

use App\Models\Ability;
use App\Models\DraconicAncestry;
use Illuminate\Database\Seeder;

class DraconicAncestrySeeder extends Seeder
{
    /**
     * Seed the draconic_ancestries table with the 10 PHB dragon types
     * available to Dragonborn characters, and their breath weapon rules.
     */
    public function run(): void
    {
        $abilities = Ability::all()->keyBy('name');

        $ancestries = [
            'Black' => ['damage_type' => 'acid', 'breath_shape' => 'line', 'save_ability' => 'Dexterity'],
            'Blue' => ['damage_type' => 'lightning', 'breath_shape' => 'line', 'save_ability' => 'Dexterity'],
            'Brass' => ['damage_type' => 'fire', 'breath_shape' => 'line', 'save_ability' => 'Dexterity'],
            'Bronze' => ['damage_type' => 'lightning', 'breath_shape' => 'line', 'save_ability' => 'Dexterity'],
            'Copper' => ['damage_type' => 'acid', 'breath_shape' => 'line', 'save_ability' => 'Dexterity'],
            'Gold' => ['damage_type' => 'fire', 'breath_shape' => 'cone', 'save_ability' => 'Dexterity'],
            'Green' => ['damage_type' => 'poison', 'breath_shape' => 'cone', 'save_ability' => 'Constitution'],
            'Red' => ['damage_type' => 'fire', 'breath_shape' => 'cone', 'save_ability' => 'Dexterity'],
            'Silver' => ['damage_type' => 'cold', 'breath_shape' => 'cone', 'save_ability' => 'Constitution'],
            'White' => ['damage_type' => 'cold', 'breath_shape' => 'cone', 'save_ability' => 'Constitution'],
        ];

        foreach ($ancestries as $name => $data) {
            DraconicAncestry::updateOrCreate(
                ['name' => $name],
                [
                    'damage_type' => $data['damage_type'],
                    'breath_shape' => $data['breath_shape'],
                    'save_ability_id' => $abilities[$data['save_ability']]->id,
                ],
            );
        }
    }
}
