<?php

namespace Database\Factories;

use App\Models\Ability;
use App\Models\DraconicAncestry;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DraconicAncestry>
 */
class DraconicAncestryFactory extends Factory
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
            'damage_type' => fake()->randomElement(['acid', 'cold', 'fire', 'lightning', 'poison']),
            'breath_shape' => fake()->randomElement(['line', 'cone']),
            'save_ability_id' => Ability::factory(),
        ];
    }
}
