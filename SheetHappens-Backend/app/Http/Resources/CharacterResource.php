<?php

namespace App\Http\Resources;

use App\Models\Ability;
use App\Models\Character;
use App\Models\Skill;
use App\Models\Spell;
use App\Models\Weapon;
use App\Support\CharacterCalculator;
use App\Support\DomainSpells;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Http\Resources\MissingValue;
use Illuminate\Support\Collection;

/**
 * Renders a Character with every PHB-derived value computed here (nothing
 * derived is stored on the model): final ability scores/modifiers, AC,
 * hit points, initiative, passive perception, spell DC/attack/prepared count, merged
 * proficiencies & languages, and structured racial traits.
 *
 * @mixin Character
 */
class CharacterResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $character = $this->character();
        $proficiencyBonus = CharacterCalculator::proficiencyBonus($character->level);
        $finalScores = $character->finalAbilityScores();
        $modifiers = $finalScores->map(fn (int $score) => CharacterCalculator::abilityModifier($score));

        $dexModifier = $modifiers[$this->abilityId($character, 'Dexterity')] ?? 0;
        $conModifier = $modifiers[$this->abilityId($character, 'Constitution')] ?? 0;
        $hasUnarmoredDefense = $character->characterClass?->name === 'Barbarian';

        return [
            'id' => $character->id,
            'name' => $character->name,
            'level' => $character->level,
            'alignment' => $character->alignment,
            'appearance' => $character->appearance,
            'personality_traits' => $character->personality_traits,
            'ideals' => $character->ideals,
            'bonds' => $character->bonds,
            'flaws' => $character->flaws,
            'proficiency_bonus' => $proficiencyBonus,
            'hit_points' => [
                'current' => $character->currentHitPoints(),
                'max' => $character->maxHitPoints(),
            ],
            'race' => $this->whenLoaded('race', fn (): array => [
                'id' => $character->race->id,
                'name' => $character->race->name,
                'speed' => $character->subrace->speed_override ?? $character->race->speed,
                'size' => $character->race->size,
                'darkvision_range' => $character->subrace->darkvision_override ?? $character->race->darkvision_range,
            ]),
            'subrace' => $this->whenLoaded('subrace', fn (): ?array => $character->subrace === null ? null : [
                'id' => $character->subrace->id,
                'name' => $character->subrace->name,
            ]),
            'class' => $this->whenLoaded('characterClass', fn (): array => [
                'id' => $character->characterClass->id,
                'name' => $character->characterClass->name,
                'hit_die' => $character->characterClass->hit_die,
                'armor_proficiencies' => $character->characterClass->armor_proficiencies,
                'weapon_proficiencies' => $character->characterClass->weapon_proficiencies,
            ]),
            'subclass' => $this->whenLoaded('subclass', fn (): ?array => $character->subclass === null ? null : [
                'id' => $character->subclass->id,
                'name' => $character->subclass->name,
            ]),
            'background' => $this->whenLoaded('background', fn (): array => [
                'id' => $character->background->id,
                'name' => $character->background->name,
                'feature_name' => $character->background->feature_name,
                'feature_description' => $character->background->feature_description,
                // What the background grants, for the sheet's background hover.
                'skills' => $character->background->skills->pluck('name')->values()->all(),
                'tools' => $character->background->tools->pluck('name')->values()->all(),
            ]),
            'fighting_style' => $this->whenLoaded('fightingStyle', fn (): ?array => $character->fightingStyle === null ? null : [
                'id' => $character->fightingStyle->id,
                'name' => $character->fightingStyle->name,
                'description' => $character->fightingStyle->description,
            ]),
            'abilities' => $this->whenLoaded('abilities', fn (): array => $character->abilities->map(function ($ability) use ($finalScores, $modifiers): array {
                return [
                    'id' => $ability->id,
                    'name' => $ability->name,
                    'base_score' => $ability->pivot->base_score,
                    'final_score' => $finalScores[$ability->id] ?? $ability->pivot->base_score,
                    'modifier' => $modifiers[$ability->id] ?? 0,
                ];
            })->all()),
            'saving_throws' => $this->savingThrows($character, $modifiers, $proficiencyBonus),
            'armor_class' => [
                'value' => CharacterCalculator::unarmoredArmorClass($dexModifier, $conModifier, $hasUnarmoredDefense),
                'label' => 'Unarmored',
            ],
            'initiative' => $dexModifier,
            'passive_perception' => CharacterCalculator::passivePerception($this->skillModifier($character, 'Perception', $modifiers, $proficiencyBonus)),
            'skills' => $this->whenLoaded('skills', fn (): array => $this->allSkills($character, $modifiers, $proficiencyBonus)),
            'proficiencies' => $this->proficiencies($character),
            'weapons' => $this->whenLoaded('weapons', fn (): array => $this->carriedWeapons($character)),
            'spellcasting' => $this->spellcasting($character, $modifiers, $proficiencyBonus),
            'features' => $this->whenLoaded('characterClass', fn (): array => $character->characterClass->features
                ->filter(fn ($feature) => $feature->pivot->level_required <= $character->level)
                ->map(fn ($feature): array => [
                    'id' => $feature->id,
                    'name' => $feature->name,
                    'description' => $feature->description,
                    'level_required' => $feature->pivot->level_required,
                    'affected_stats' => $feature->affected_stats ?? [],
                ])->values()->all()),
            'racial_traits' => $this->racialTraits($character, $modifiers, $proficiencyBonus),
            'created_at' => $character->created_at,
            'updated_at' => $character->updated_at,
        ];
    }

    private function character(): Character
    {
        /** @var Character */
        return $this->resource;
    }

    /**
     * All six saving throws (not just the class's proficient ones), so the
     * sheet shows every save with its real modifier and flags the proficient
     * ones.
     *
     * @param  Collection<int, int>  $modifiers
     * @return array<int, array<string, mixed>>|MissingValue
     */
    private function savingThrows(Character $character, Collection $modifiers, int $proficiencyBonus): array|MissingValue
    {
        if (! $character->relationLoaded('characterClass') || ! $character->relationLoaded('abilities')) {
            return new MissingValue;
        }

        $proficientIds = $character->characterClass->savingThrows->pluck('id');

        return $character->abilities->map(function (Ability $ability) use ($modifiers, $proficiencyBonus, $proficientIds): array {
            $isProficient = $proficientIds->contains($ability->id);

            return [
                'ability_id' => $ability->id,
                'ability_name' => $ability->name,
                'is_proficient' => $isProficient,
                'modifier' => ($modifiers[$ability->id] ?? 0) + ($isProficient ? $proficiencyBonus : 0),
            ];
        })->values()->all();
    }

    /**
     * Every skill in the game, not only the ones the character is proficient
     * in (the pivot only stores those), so the sheet lists all of them.
     *
     * @param  Collection<int, int>  $modifiers
     * @return array<int, array<string, mixed>>
     */
    private function allSkills(Character $character, Collection $modifiers, int $proficiencyBonus): array
    {
        $characterSkills = $character->skills->keyBy('id');

        return Skill::query()->orderBy('id')->get()->map(function (Skill $skill) use ($characterSkills, $modifiers, $proficiencyBonus): array {
            $pivot = $characterSkills->get($skill->id)?->pivot;
            $isProficient = (bool) $pivot?->is_proficient;
            $hasExpertise = (bool) $pivot?->expertise;

            return [
                'id' => $skill->id,
                'name' => $skill->name,
                'ability_id' => $skill->ability_id,
                'is_proficient' => $isProficient,
                'source' => $pivot?->source,
                'expertise' => $hasExpertise,
                'modifier' => CharacterCalculator::skillModifier($modifiers[$skill->ability_id] ?? 0, $proficiencyBonus, $isProficient, $hasExpertise),
            ];
        })->all();
    }

    private function abilityId(Character $character, string $name): ?int
    {
        if (! $character->relationLoaded('abilities')) {
            return null;
        }

        return $character->abilities->firstWhere('name', $name)?->id;
    }

    /**
     * @param  Collection<int, int>  $modifiers
     */
    private function skillModifier(Character $character, string $skillName, Collection $modifiers, int $proficiencyBonus): int
    {
        if (! $character->relationLoaded('skills')) {
            return 0;
        }

        $skill = $character->skills->firstWhere('name', $skillName);

        if ($skill === null) {
            return $modifiers[$this->abilityId($character, 'Wisdom')] ?? 0;
        }

        return CharacterCalculator::skillModifier(
            $modifiers[$skill->ability_id] ?? 0,
            $proficiencyBonus,
            (bool) $skill->pivot->is_proficient,
            (bool) $skill->pivot->expertise,
        );
    }

    /**
     * Merged armor/weapon/tool/language proficiencies from race, class and
     * background, replacing the old "Weapons" card.
     *
     * @return array<string, mixed>
     */
    private function proficiencies(Character $character): array
    {
        $armor = $character->relationLoaded('characterClass') && $character->characterClass->armor_proficiencies !== null
            ? explode(', ', $character->characterClass->armor_proficiencies)
            : [];
        $classWeapons = $character->relationLoaded('characterClass') && $character->characterClass->weapon_proficiencies !== null
            ? explode(', ', $character->characterClass->weapon_proficiencies)
            : [];
        // Racial weapon training (Dwarf, Elf, Drow) listed alphabetically by
        // weapon name after the class's summary, e.g. "Daggers, ..., Battleaxe".
        $racialWeapons = $character->race->weapons->pluck('name')
            ->merge($character->subrace?->weapons->pluck('name') ?? collect())
            ->sort()
            ->values();
        $weapons = collect($classWeapons)->merge($racialWeapons)->unique()->values()->all();

        $fixedBackgroundTools = $character->relationLoaded('background')
            ? $character->background->tools->pluck('name')
            : collect();
        $chosenTools = $character->relationLoaded('tools') ? $character->tools->pluck('name') : collect();
        $classToolNames = $character->relationLoaded('characterClass') && $character->characterClass->name === 'Rogue'
            ? collect(["Thieves' Tools"])
            : collect();

        $fixedRaceLanguages = $character->relationLoaded('race') ? $character->race->languages->pluck('name') : collect();
        $chosenLanguages = $character->relationLoaded('languages') ? $character->languages->pluck('name') : collect();

        return [
            'armor' => $armor,
            'weapons' => $weapons,
            'tools' => $fixedBackgroundTools->merge($chosenTools)->merge($classToolNames)->unique()->values()->all(),
            'languages' => $fixedRaceLanguages->merge($chosenLanguages)->unique()->values()->all(),
        ];
    }

    /**
     * Carried weapons, each flagged with whether the character is proficient
     * with it. Non-proficient weapons are allowed (PHB: no proficiency bonus
     * to the attack roll) — the sheet flags them in red rather than hiding them.
     *
     * @return array<int, array<string, mixed>>
     */
    private function carriedWeapons(Character $character): array
    {
        $proficientIds = $character->proficientWeaponIds();

        return $character->weapons->map(fn ($weapon): array => [
            'id' => $weapon->id,
            'name' => $weapon->name,
            'category' => $weapon->category,
            'damage_dice' => $weapon->damage_dice,
            'damage_type' => $weapon->damage_type,
            'quantity' => $weapon->pivot->quantity,
            'equipped' => (bool) $weapon->pivot->equipped,
            'is_proficient' => $proficientIds->contains($weapon->id),
        ])->all();
    }

    /**
     * A spell as the sheet lists it (name, level, school and description for
     * its hover).
     *
     * @return array{id: int, name: string, level: int, school: string, description: string}
     */
    private function spellSummary(Spell $spell): array
    {
        return [
            'id' => $spell->id,
            'name' => $spell->name,
            'level' => $spell->level,
            'school' => $spell->school,
            'description' => $spell->description,
        ];
    }

    /**
     * @param  Collection<int, int>  $modifiers
     * @return array<string, mixed>|null
     */
    private function spellcasting(Character $character, Collection $modifiers, int $proficiencyBonus): ?array
    {
        if (! $character->relationLoaded('characterClass') || $character->characterClass->spellcasting_ability_id === null) {
            return null;
        }

        $abilityModifier = $modifiers[$character->characterClass->spellcasting_ability_id] ?? 0;
        $isWizard = $character->characterClass->name === 'Wizard';

        $knownSpells = $character->relationLoaded('spells') ? $character->spells : collect();
        $cantrips = $knownSpells->where('level', 0);
        $spellbookSpells = $knownSpells->where('level', '>=', 1)->sortBy([['level', 'asc'], ['name', 'asc']]);

        $domainSpellNames = $character->relationLoaded('subclass')
            ? DomainSpells::namesFor($character->subclass?->name, $character->level)
            : [];
        $domainSpells = $domainSpellNames === []
            ? collect()
            : Spell::query()->whereIn('name', $domainSpellNames)->orderBy('level')->orderBy('name')->get();

        return [
            'ability' => $character->characterClass->spellcastingAbility?->name,
            'save_dc' => CharacterCalculator::spellSaveDc($proficiencyBonus, $abilityModifier),
            'attack_bonus' => CharacterCalculator::spellAttackBonus($proficiencyBonus, $abilityModifier),
            'cantrips_known' => $cantrips->map(fn (Spell $spell) => $this->spellSummary($spell))->values()->all(),
            'cantrips_known_count' => CharacterCalculator::cantripsKnown($character->level),
            // A list of {level, slots}: JSON resources re-index numeric keys,
            // so a spell-level => slots map would lose its levels.
            'spell_slots' => collect(CharacterCalculator::spellSlots($character->level))
                ->map(fn (int $slots, int $spellLevel): array => ['level' => $spellLevel, 'slots' => $slots])
                ->values()
                ->all(),
            'max_spell_level' => CharacterCalculator::maxSpellLevel($character->level),
            'prepared_spell_count' => CharacterCalculator::preparedSpellCount($abilityModifier, $character->level),
            'prepared_spells' => $domainSpells->map(fn (Spell $spell) => $this->spellSummary($spell) + ['always_prepared' => true])->values()->all(),
            'spellbook' => $isWizard
                ? $spellbookSpells->map(fn (Spell $spell) => $this->spellSummary($spell))->values()->all()
                : null,
        ];
    }

    /**
     * @param  Collection<int, int>  $modifiers
     * @return array<string, mixed>
     */
    private function racialTraits(Character $character, Collection $modifiers, int $proficiencyBonus): array
    {
        $features = collect();
        if ($character->relationLoaded('race')) {
            $features = $features->merge($character->race->features);
        }
        if ($character->relationLoaded('subrace') && $character->subrace !== null) {
            $features = $features->merge($character->subrace->features);
        }

        $draconicAncestry = null;
        if ($character->relationLoaded('draconicAncestry') && $character->draconicAncestry !== null) {
            $conModifier = $modifiers[$this->abilityId($character, 'Constitution')] ?? 0;
            $draconicAncestry = [
                'name' => $character->draconicAncestry->name,
                'damage_type' => $character->draconicAncestry->damage_type,
                'breath_shape' => $character->draconicAncestry->breath_shape,
                'save_ability' => $character->draconicAncestry->saveAbility?->name,
                'save_dc' => CharacterCalculator::breathWeaponSaveDc($proficiencyBonus, $conModifier),
            ];
        }

        return [
            'features' => $features->map(fn ($feature): array => [
                'id' => $feature->id,
                'name' => $feature->name,
                'description' => $feature->description,
                'affected_stats' => $feature->affected_stats ?? [],
            ])->values()->all(),
            'draconic_ancestry' => $draconicAncestry,
            'high_elf_cantrip' => $character->relationLoaded('highElfCantrip') && $character->highElfCantrip !== null
                ? $this->spellSummary($character->highElfCantrip)
                : null,
        ];
    }
}
