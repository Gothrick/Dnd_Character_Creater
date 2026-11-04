<?php

namespace App\Actions;

use App\Models\Character;
use App\Support\CharacterCalculator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class LevelUpCharacterAction
{
    /**
     * Spells a wizard copies into the spellbook at each wizard level after
     * the first (PHB, "Your Spellbook").
     */
    public const WIZARD_SPELLS_PER_LEVEL = 2;

    /**
     * Applies the next level, with the player's choices already validated by
     * LevelUpCharacterRequest.
     *
     * @param  array{
     *     subclass_id?: int|null,
     *     ability_increases?: array<int, array{ability_id: int, amount: int}>,
     *     spellbook_spells?: array<int, int>,
     *     cantrip_id?: int|null,
     * }  $choices
     */
    public function execute(Character $character, array $choices): Character
    {
        return DB::transaction(function () use ($character, $choices): Character {
            $character = Character::whereKey($character->id)->lockForUpdate()->firstOrFail();
            $character->loadMissing('characterClass', 'abilities');

            $targetLevel = $character->level + 1;
            $class = $character->characterClass;
            $previousMaxHitPoints = $character->maxHitPoints();

            if ($targetLevel === $class->subclass_level && ($choices['subclass_id'] ?? null) !== null) {
                $character->subclass_id = $choices['subclass_id'];
            }

            foreach ($choices['ability_increases'] ?? [] as $increase) {
                $current = $character->abilities->firstWhere('id', $increase['ability_id'])?->pivot->base_score ?? 10;
                $character->abilities()->syncWithoutDetaching([
                    $increase['ability_id'] => [
                        'base_score' => $current + $increase['amount'],
                    ],
                ]);
            }

            // New spells (validated by LevelUpCharacterRequest): a wizard's
            // two spellbook additions, and a new cantrip at level 4.
            $newSpellIds = collect($choices['spellbook_spells'] ?? []);
            if (($choices['cantrip_id'] ?? null) !== null) {
                $newSpellIds->push($choices['cantrip_id']);
            }
            if ($newSpellIds->isNotEmpty()) {
                $character->spells()->syncWithoutDetaching($newSpellIds->all());
            }

            $character->level = $targetLevel;

            // A wounded character keeps its damage but gains the new level's
            // hit points (including a retroactive CON increase from an ASI);
            // one at full health (null) simply follows the new maximum.
            if ($character->current_hp !== null) {
                $character->unsetRelation('abilities');
                $character->current_hp += $character->maxHitPoints() - $previousMaxHitPoints;
            }

            $character->save();

            return $character->fresh(['race', 'characterClass', 'subclass', 'abilities', 'skills']);
        });
    }

    /**
     * What the next level unlocks and which choices it requires.
     *
     * @return array<string, mixed>
     */
    public function preview(Character $character): array
    {
        $character->loadMissing('characterClass', 'abilities');
        $targetLevel = $character->level + 1;
        $class = $character->characterClass;

        if ($targetLevel > 5) {
            return ['current_level' => $character->level, 'max_level_reached' => true];
        }

        $unlocked = $class->features()
            ->wherePivot('level_required', $targetLevel)
            ->get(['features.id', 'features.name', 'features.description']);

        return [
            'target_level' => $targetLevel,
            'unlocked_features' => $unlocked,
            'requires_subclass_choice' => $targetLevel === $class->subclass_level && $character->subclass_id === null,
            'eligible_subclasses' => $targetLevel === $class->subclass_level
                ? $class->subclasses()->get(['id', 'name'])
                : Collection::make(),
            'new_spellbook_spells' => $class->spellbook_spells_at_creation > 0 ? self::WIZARD_SPELLS_PER_LEVEL : 0,
            'max_spell_level' => $class->spellcasting_ability_id !== null ? CharacterCalculator::maxSpellLevel($targetLevel) : null,
            'new_cantrips' => $class->spellcasting_ability_id !== null
                ? CharacterCalculator::cantripsKnown($targetLevel) - CharacterCalculator::cantripsKnown($character->level)
                : 0,
            'requires_ability_score_improvement' => $class->features()
                ->wherePivot('level_required', $targetLevel)
                ->wherePivot('grants_asi', true)
                ->exists(),
        ];
    }
}
