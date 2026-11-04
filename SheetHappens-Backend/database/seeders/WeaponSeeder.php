<?php

namespace Database\Seeders;

use App\Models\Weapon;
use Illuminate\Database\Seeder;

class WeaponSeeder extends Seeder
{
    /**
     * Seed the weapons table with the standard D&D 5e SRD weapon list.
     */
    public function run(): void
    {
        $weapons = [
            // Simple melee
            ['name' => 'Club', 'category' => 'simple_melee', 'damage_dice' => '1d4', 'damage_type' => 'bludgeoning'],
            ['name' => 'Dagger', 'category' => 'simple_melee', 'damage_dice' => '1d4', 'damage_type' => 'piercing'],
            ['name' => 'Greatclub', 'category' => 'simple_melee', 'damage_dice' => '1d8', 'damage_type' => 'bludgeoning'],
            ['name' => 'Handaxe', 'category' => 'simple_melee', 'damage_dice' => '1d6', 'damage_type' => 'slashing'],
            ['name' => 'Javelin', 'category' => 'simple_melee', 'damage_dice' => '1d6', 'damage_type' => 'piercing'],
            ['name' => 'Light Hammer', 'category' => 'simple_melee', 'damage_dice' => '1d4', 'damage_type' => 'bludgeoning'],
            ['name' => 'Mace', 'category' => 'simple_melee', 'damage_dice' => '1d6', 'damage_type' => 'bludgeoning'],
            ['name' => 'Quarterstaff', 'category' => 'simple_melee', 'damage_dice' => '1d6', 'damage_type' => 'bludgeoning'],
            ['name' => 'Sickle', 'category' => 'simple_melee', 'damage_dice' => '1d4', 'damage_type' => 'slashing'],
            ['name' => 'Spear', 'category' => 'simple_melee', 'damage_dice' => '1d6', 'damage_type' => 'piercing'],

            // Simple ranged
            ['name' => 'Light Crossbow', 'category' => 'simple_ranged', 'damage_dice' => '1d8', 'damage_type' => 'piercing'],
            ['name' => 'Dart', 'category' => 'simple_ranged', 'damage_dice' => '1d4', 'damage_type' => 'piercing'],
            ['name' => 'Shortbow', 'category' => 'simple_ranged', 'damage_dice' => '1d6', 'damage_type' => 'piercing'],
            ['name' => 'Sling', 'category' => 'simple_ranged', 'damage_dice' => '1d4', 'damage_type' => 'bludgeoning'],

            // Martial melee
            ['name' => 'Battleaxe', 'category' => 'martial_melee', 'damage_dice' => '1d8', 'damage_type' => 'slashing'],
            ['name' => 'Flail', 'category' => 'martial_melee', 'damage_dice' => '1d8', 'damage_type' => 'bludgeoning'],
            ['name' => 'Glaive', 'category' => 'martial_melee', 'damage_dice' => '1d10', 'damage_type' => 'slashing'],
            ['name' => 'Greataxe', 'category' => 'martial_melee', 'damage_dice' => '1d12', 'damage_type' => 'slashing'],
            ['name' => 'Greatsword', 'category' => 'martial_melee', 'damage_dice' => '2d6', 'damage_type' => 'slashing'],
            ['name' => 'Halberd', 'category' => 'martial_melee', 'damage_dice' => '1d10', 'damage_type' => 'slashing'],
            ['name' => 'Lance', 'category' => 'martial_melee', 'damage_dice' => '1d12', 'damage_type' => 'piercing'],
            ['name' => 'Longsword', 'category' => 'martial_melee', 'damage_dice' => '1d8', 'damage_type' => 'slashing'],
            ['name' => 'Maul', 'category' => 'martial_melee', 'damage_dice' => '2d6', 'damage_type' => 'bludgeoning'],
            ['name' => 'Morningstar', 'category' => 'martial_melee', 'damage_dice' => '1d8', 'damage_type' => 'piercing'],
            ['name' => 'Pike', 'category' => 'martial_melee', 'damage_dice' => '1d10', 'damage_type' => 'piercing'],
            ['name' => 'Rapier', 'category' => 'martial_melee', 'damage_dice' => '1d8', 'damage_type' => 'piercing'],
            ['name' => 'Scimitar', 'category' => 'martial_melee', 'damage_dice' => '1d6', 'damage_type' => 'slashing'],
            ['name' => 'Shortsword', 'category' => 'martial_melee', 'damage_dice' => '1d6', 'damage_type' => 'piercing'],
            ['name' => 'Trident', 'category' => 'martial_melee', 'damage_dice' => '1d6', 'damage_type' => 'piercing'],
            ['name' => 'War Pick', 'category' => 'martial_melee', 'damage_dice' => '1d8', 'damage_type' => 'piercing'],
            ['name' => 'Warhammer', 'category' => 'martial_melee', 'damage_dice' => '1d8', 'damage_type' => 'bludgeoning'],
            ['name' => 'Whip', 'category' => 'martial_melee', 'damage_dice' => '1d4', 'damage_type' => 'slashing'],

            // Martial ranged
            ['name' => 'Blowgun', 'category' => 'martial_ranged', 'damage_dice' => '1d1', 'damage_type' => 'piercing'],
            ['name' => 'Hand Crossbow', 'category' => 'martial_ranged', 'damage_dice' => '1d6', 'damage_type' => 'piercing'],
            ['name' => 'Heavy Crossbow', 'category' => 'martial_ranged', 'damage_dice' => '1d10', 'damage_type' => 'piercing'],
            ['name' => 'Longbow', 'category' => 'martial_ranged', 'damage_dice' => '1d8', 'damage_type' => 'piercing'],
        ];

        foreach ($weapons as $weapon) {
            Weapon::create($weapon);
        }
    }
}
