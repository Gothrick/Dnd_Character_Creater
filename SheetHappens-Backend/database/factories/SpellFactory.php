<?php

namespace Database\Factories;

use App\Models\Spell;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Spell>
 */
class SpellFactory extends Factory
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
            'level' => fake()->numberBetween(0, 1),
            'school' => fake()->randomElement([
                'Abjuration', 'Conjuration', 'Divination', 'Enchantment',
                'Evocation', 'Illusion', 'Necromancy', 'Transmutation',
            ]),
            'description' => fake()->sentence(),
        ];
    }
}
