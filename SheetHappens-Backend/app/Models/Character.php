<?php

namespace App\Models;

use App\Support\CharacterCalculator;
use Database\Factories\CharacterFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * @property int $id
 * @property int $user_id
 * @property int $race_id
 * @property int|null $subrace_id
 * @property int $class_id
 * @property int|null $subclass_id
 * @property int $background_id
 * @property int|null $draconic_ancestry_id
 * @property int|null $high_elf_cantrip_id
 * @property int|null $fighting_style_id
 * @property int|null $expertise_tool_id
 * @property string|null $ability_score_method
 * @property string $name
 * @property int $level
 * @property int|null $current_hp
 * @property string|null $alignment
 * @property string|null $appearance
 * @property string|null $personality_traits
 * @property string|null $ideals
 * @property string|null $bonds
 * @property string|null $flaws
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read EloquentCollection<int, Ability&object{pivot: CharacterAbility}> $abilities
 * @property-read EloquentCollection<int, Skill&object{pivot: CharacterSkill}> $skills
 * @property-read EloquentCollection<int, Weapon&object{pivot: CharacterWeapon}> $weapons
 */
#[Fillable([
    'user_id', 'race_id', 'subrace_id', 'class_id', 'subclass_id', 'background_id',
    'draconic_ancestry_id', 'high_elf_cantrip_id', 'fighting_style_id', 'expertise_tool_id',
    'ability_score_method', 'name', 'level', 'current_hp',
    'alignment', 'appearance', 'personality_traits', 'ideals', 'bonds', 'flaws',
])]
class Character extends Model
{
    /** @use HasFactory<CharacterFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Race, $this>
     */
    public function race(): BelongsTo
    {
        return $this->belongsTo(Race::class);
    }

    /**
     * @return BelongsTo<Subrace, $this>
     */
    public function subrace(): BelongsTo
    {
        return $this->belongsTo(Subrace::class);
    }

    /**
     * @return BelongsTo<CharacterClass, $this>
     */
    public function characterClass(): BelongsTo
    {
        return $this->belongsTo(CharacterClass::class, 'class_id');
    }

    /**
     * @return BelongsTo<Subclass, $this>
     */
    public function subclass(): BelongsTo
    {
        return $this->belongsTo(Subclass::class);
    }

    /**
     * @return BelongsTo<Background, $this>
     */
    public function background(): BelongsTo
    {
        return $this->belongsTo(Background::class);
    }

    /**
     * @return BelongsTo<DraconicAncestry, $this>
     */
    public function draconicAncestry(): BelongsTo
    {
        return $this->belongsTo(DraconicAncestry::class);
    }

    /**
     * @return BelongsTo<Spell, $this>
     */
    public function highElfCantrip(): BelongsTo
    {
        return $this->belongsTo(Spell::class, 'high_elf_cantrip_id');
    }

    /**
     * @return BelongsTo<FightingStyle, $this>
     */
    public function fightingStyle(): BelongsTo
    {
        return $this->belongsTo(FightingStyle::class);
    }

    /**
     * @return BelongsTo<Tool, $this>
     */
    public function expertiseTool(): BelongsTo
    {
        return $this->belongsTo(Tool::class, 'expertise_tool_id');
    }

    /**
     * @return BelongsToMany<Ability, $this, CharacterAbility>
     */
    public function abilities(): BelongsToMany
    {
        return $this->belongsToMany(Ability::class, 'character_ability')
            ->using(CharacterAbility::class)
            ->withPivot('base_score');
    }

    /**
     * @return BelongsToMany<Ability, $this>
     */
    public function abilityBonusChoices(): BelongsToMany
    {
        return $this->belongsToMany(Ability::class, 'character_ability_bonus_choice');
    }

    /**
     * @return BelongsToMany<Skill, $this, CharacterSkill>
     */
    public function skills(): BelongsToMany
    {
        return $this->belongsToMany(Skill::class, 'character_skill')
            ->using(CharacterSkill::class)
            ->withPivot('is_proficient', 'source', 'expertise');
    }

    /**
     * @return BelongsToMany<Weapon, $this, CharacterWeapon>
     */
    public function weapons(): BelongsToMany
    {
        return $this->belongsToMany(Weapon::class, 'character_weapon')
            ->using(CharacterWeapon::class)
            ->withPivot('quantity', 'equipped');
    }

    /**
     * @return BelongsToMany<Language, $this>
     */
    public function languages(): BelongsToMany
    {
        return $this->belongsToMany(Language::class, 'character_language');
    }

    /**
     * @return BelongsToMany<Tool, $this>
     */
    public function tools(): BelongsToMany
    {
        return $this->belongsToMany(Tool::class, 'character_tool');
    }

    /**
     * @return BelongsToMany<Spell, $this>
     */
    public function spells(): BelongsToMany
    {
        return $this->belongsToMany(Spell::class, 'character_spell');
    }

    /**
     * Ids of every weapon the character is proficient with: its class's
     * weapons plus its race's and subrace's weapon training.
     *
     * @return Collection<int, int>
     */
    public function proficientWeaponIds(): Collection
    {
        $this->loadMissing('characterClass.weapons', 'race.weapons', 'subrace.weapons');

        return $this->characterClass->weapons->pluck('id')
            ->merge($this->race->weapons->pluck('id'))
            ->merge($this->subrace?->weapons->pluck('id') ?? collect())
            ->unique()
            ->values();
    }

    /**
     * Final score per ability id: base score + race + subrace + Half-Elf
     * choice bonuses. Lives on the model (not only in CharacterResource)
     * because hit point rules need the final Constitution too.
     *
     * @return Collection<int, int>
     */
    public function finalAbilityScores(): Collection
    {
        $this->loadMissing('abilities', 'race.abilityBonuses', 'subrace.abilityBonuses', 'abilityBonusChoices');

        $raceBonuses = $this->race?->abilityBonuses->pluck('pivot.bonus_value', 'id') ?? collect();
        $subraceBonuses = $this->subrace?->abilityBonuses->pluck('pivot.bonus_value', 'id') ?? collect();
        $choiceIds = $this->abilityBonusChoices->pluck('id');
        $choiceAmount = $this->race->extra_ability_choice_amount ?? 0;

        return $this->abilities->mapWithKeys(function ($ability) use ($raceBonuses, $subraceBonuses, $choiceIds, $choiceAmount): array {
            $bonus = ($raceBonuses[$ability->id] ?? 0) + ($subraceBonuses[$ability->id] ?? 0);
            if ($choiceIds->contains($ability->id)) {
                $bonus += $choiceAmount;
            }

            return [$ability->id => $ability->pivot->base_score + $bonus];
        });
    }

    /**
     * Maximum hit points at the character's current level, from the class
     * hit die, final Constitution modifier and Hill Dwarf's Dwarven
     * Toughness (+1 per level). A character without a stored Constitution
     * score is treated as having 10 (modifier +0).
     */
    public function maxHitPoints(): int
    {
        $this->loadMissing('characterClass', 'subrace');

        $finalScores = $this->finalAbilityScores();
        $constitutionId = $this->abilities->firstWhere('name', 'Constitution')?->id;
        $constitutionScore = $finalScores[$constitutionId] ?? 10;

        return CharacterCalculator::maxHitPoints(
            CharacterCalculator::hitDieFaces($this->characterClass->hit_die),
            CharacterCalculator::abilityModifier($constitutionScore),
            $this->level,
            $this->subrace?->name === 'Hill Dwarf' ? 1 : 0,
        );
    }

    /**
     * Current hit points: the stored value, or the maximum when none was
     * ever set (a fresh character is at full health), never above the max.
     */
    public function currentHitPoints(): int
    {
        $maxHitPoints = $this->maxHitPoints();

        return min($this->current_hp ?? $maxHitPoints, $maxHitPoints);
    }
}
