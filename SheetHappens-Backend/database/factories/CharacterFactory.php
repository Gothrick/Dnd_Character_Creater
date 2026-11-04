<?php

namespace Database\Factories;

use App\Models\Background;
use App\Models\Character;
use App\Models\CharacterClass;
use App\Models\Race;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Character>
 */
class CharacterFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'race_id' => Race::factory(),
            'class_id' => CharacterClass::factory(),
            'subclass_id' => null,
            'background_id' => Background::factory(),
            'ability_score_method' => 'manual',
            'name' => fake()->name(),
            'level' => fake()->numberBetween(1, 5),
        ];
    }
}
