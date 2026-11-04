<?php

namespace App\Models;

use Database\Factories\RaceFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property int $speed
 * @property string $size
 * @property int|null $darkvision_range
 * @property int $extra_skill_choice_count
 * @property int $extra_language_choice_count
 * @property int $extra_ability_choice_count
 * @property int $extra_ability_choice_amount
 * @property bool $has_draconic_ancestry_choice
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'name', 'speed', 'size', 'darkvision_range',
    'extra_skill_choice_count', 'extra_language_choice_count',
    'extra_ability_choice_count', 'extra_ability_choice_amount',
    'has_draconic_ancestry_choice',
])]
class Race extends Model
{
    /** @use HasFactory<RaceFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'has_draconic_ancestry_choice' => 'boolean',
        ];
    }

    /**
     * @return HasMany<Character, $this>
     */
    public function characters(): HasMany
    {
        return $this->hasMany(Character::class);
    }

    /**
     * @return HasMany<Subrace, $this>
     */
    public function subraces(): HasMany
    {
        return $this->hasMany(Subrace::class);
    }

    /**
     * @return BelongsToMany<Feature, $this>
     */
    public function features(): BelongsToMany
    {
        return $this->belongsToMany(Feature::class, 'race_feature');
    }

    /**
     * @return BelongsToMany<Ability, $this>
     */
    public function abilityBonuses(): BelongsToMany
    {
        return $this->belongsToMany(Ability::class, 'race_ability_bonus')
            ->withPivot('bonus_value');
    }

    /**
     * @return BelongsToMany<Language, $this>
     */
    public function languages(): BelongsToMany
    {
        return $this->belongsToMany(Language::class, 'race_language');
    }

    /**
     * Weapons granted by racial weapon training (Dwarven Combat Training).
     *
     * @return BelongsToMany<Weapon, $this>
     */
    public function weapons(): BelongsToMany
    {
        return $this->belongsToMany(Weapon::class, 'race_weapon');
    }
}
