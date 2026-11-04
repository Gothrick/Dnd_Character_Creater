<?php

namespace Database\Factories;

use App\Models\CharacterClass;
use App\Models\Subclass;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Subclass>
 */
class SubclassFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'class_id' => CharacterClass::factory(),
            'name' => fake()->unique()->word(),
        ];
    }
}
