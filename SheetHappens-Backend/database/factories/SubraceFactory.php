<?php

namespace Database\Factories;

use App\Models\Race;
use App\Models\Subrace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Subrace>
 */
class SubraceFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'race_id' => Race::factory(),
            'name' => fake()->unique()->word(),
        ];
    }
}
