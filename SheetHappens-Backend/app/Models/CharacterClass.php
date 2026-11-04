<?php

namespace App\Models;

use Database\Factories\CharacterClassFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $hit_die
 * @property string|null $armor_proficiencies
 * @property string|null $weapon_proficiencies
 * @property int|null $primary_ability_id
 * @property int $skill_choice_count
 * @property int|null $spellcasting_ability_id
 * @property int $cantrips_known_at_creation
 * @property int $spellbook_spells_at_creation
 * @property int $spell_slots_level_1
 * @property bool $has_fighting_style_choice
 * @property bool $has_expertise_choice
 * @property int $expertise_choice_count
 * @property int $subclass_level
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read EloquentCollection<int, Feature&object{pivot: ClassFeature}> $features
 */
#[Fillable([
    'name', 'hit_die', 'armor_proficiencies', 'weapon_proficiencies', 'primary_ability_id', 'skill_choice_count', 'spellcasting_ability_id',
    'cantrips_known_at_creation', 'spellbook_spells_at_creation', 'spell_slots_level_1',
    'has_fighting_style_choice', 'has_expertise_choice', 'expertise_choice_count',
    'subclass_level',
])]
class CharacterClass extends Model
{
    /** @use HasFactory<CharacterClassFactory> */
    use HasFactory;

    protected $table = 'classes';

    protected function casts(): array
    {
        return [
            'has_fighting_style_choice' => 'boolean',
            'has_expertise_choice' => 'boolean',
        ];
    }

    /**
     * @return HasMany<Subclass, $this>
     */
    public function subclasses(): HasMany
    {
        return $this->hasMany(Subclass::class, 'class_id');
    }

    /**
     * @return HasMany<Character, $this>
     */
    public function characters(): HasMany
    {
        return $this->hasMany(Character::class, 'class_id');
    }

    /**
     * @return BelongsToMany<Feature, $this, ClassFeature>
     */
    public function features(): BelongsToMany
    {
        return $this->belongsToMany(Feature::class, 'class_feature', 'class_id', 'feature_id')
            ->using(ClassFeature::class)
            ->withPivot('level_required', 'grants_asi');
    }

    /**
     * @return BelongsToMany<Ability, $this>
     */
    public function savingThrows(): BelongsToMany
    {
        return $this->belongsToMany(Ability::class, 'class_saving_throw', 'class_id', 'ability_id');
    }

    /**
     * @return BelongsToMany<Skill, $this>
     */
    public function skills(): BelongsToMany
    {
        return $this->belongsToMany(Skill::class, 'class_skill', 'class_id', 'skill_id');
    }

    /**
     * @return BelongsTo<Ability, $this>
     */
    public function spellcastingAbility(): BelongsTo
    {
        return $this->belongsTo(Ability::class, 'spellcasting_ability_id');
    }

    /**
     * @return BelongsTo<Ability, $this>
     */
    public function primaryAbility(): BelongsTo
    {
        return $this->belongsTo(Ability::class, 'primary_ability_id');
    }

    /**
     * @return BelongsToMany<Spell, $this>
     */
    public function spells(): BelongsToMany
    {
        return $this->belongsToMany(Spell::class, 'class_spell', 'class_id', 'spell_id');
    }

    /**
     * Weapons this class is proficient with (see WeaponProficiencySeeder).
     *
     * @return BelongsToMany<Weapon, $this>
     */
    public function weapons(): BelongsToMany
    {
        return $this->belongsToMany(Weapon::class, 'class_weapon', 'class_id', 'weapon_id');
    }
}
