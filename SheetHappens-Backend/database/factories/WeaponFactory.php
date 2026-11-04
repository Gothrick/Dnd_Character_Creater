<?php

namespace Database\Factories;

use App\Models\Weapon;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Weapon>
 */
class WeaponFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->word(),
            'category' => fake()->randomElement(['simple_melee', 'simple_ranged', 'martial_melee', 'martial_ranged']),
            'damage_dice' => fake()->randomElement(['1d4', '1d6', '1d8', '1d10', '1d12']),
            'damage_type' => fake()->randomElement(['bludgeoning', 'piercing', 'slashing']),
        ];
    }
}
