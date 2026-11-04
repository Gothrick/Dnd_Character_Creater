<?php

namespace App\Models;

use Database\Factories\SubraceFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $race_id
 * @property string $name
 * @property int|null $speed_override
 * @property int|null $darkvision_override
 * @property bool $grants_wizard_cantrip
 * @property int $extra_language_choice_count
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'race_id', 'name', 'speed_override', 'darkvision_override',
    'grants_wizard_cantrip', 'extra_language_choice_count',
])]
class Subrace extends Model
{
    /** @use HasFactory<SubraceFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'grants_wizard_cantrip' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Race, $this>
     */
    public function race(): BelongsTo
    {
        return $this->belongsTo(Race::class);
    }

    /**
     * @return HasMany<Character, $this>
     */
    public function characters(): HasMany
    {
        return $this->hasMany(Character::class);
    }

    /**
     * @return BelongsToMany<Ability, $this>
     */
    public function abilityBonuses(): BelongsToMany
    {
        return $this->belongsToMany(Ability::class, 'subrace_ability_bonus')
            ->withPivot('bonus_value');
    }

    /**
     * @return BelongsToMany<Feature, $this>
     */
    public function features(): BelongsToMany
    {
        return $this->belongsToMany(Feature::class, 'subrace_feature');
    }

    /**
     * Weapons granted by subracial weapon training (Elf/Drow Weapon Training).
     *
     * @return BelongsToMany<Weapon, $this>
     */
    public function weapons(): BelongsToMany
    {
        return $this->belongsToMany(Weapon::class, 'subrace_weapon');
    }
}
