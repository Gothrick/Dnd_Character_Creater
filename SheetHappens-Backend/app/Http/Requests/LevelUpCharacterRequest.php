<?php

namespace App\Http\Requests;

use App\Actions\LevelUpCharacterAction;
use App\Models\Character;
use App\Models\Subclass;
use App\Support\CharacterCalculator;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class LevelUpCharacterRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     * Note: Ownership is verified in the controller via ownedCharacters.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'subclass_id' => ['nullable', 'integer', 'exists:subclasses,id'],
            'ability_increases' => ['sometimes', 'array'],
            'ability_increases.*.ability_id' => ['required_with:ability_increases', 'integer', 'exists:abilities,id'],
            'ability_increases.*.amount' => ['required_with:ability_increases', 'integer', 'in:1,2'],
            'spellbook_spells' => ['sometimes', 'array'],
            'spellbook_spells.*' => ['integer', 'distinct', 'exists:spells,id'],
            'cantrip_id' => ['nullable', 'integer', 'exists:spells,id'],
        ];
    }

    /** Methode de montee de niveau **/
    protected function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            /** @var Character|null $character */
            $character = $this->user()
                ->ownedCharacters()
                ->with(['characterClass', 'spells'])
                ->whereKey($this->route('character'))
                ->first();

            if ($character === null) {
                return;
            }

            $targetLevel = $character->level + 1;

            if ($targetLevel > 5) {
                $validator->errors()->add('level', __('Le niveau maximum (5) est déjà atteint.'));

                return;
            }

            $class = $character->characterClass;
            $needsSubclass = $targetLevel === $class->subclass_level && $character->subclass_id === null;

            if ($needsSubclass && $this->input('subclass_id') === null) {
                $validator->errors()->add('subclass_id', __('Une sous-classe doit être choisie à ce niveau.'));
            }

            if ($this->input('subclass_id') !== null) {
                $valid = Subclass::query()
                    ->whereKey($this->input('subclass_id'))
                    ->where('class_id', $class->id)
                    ->exists();

                if (! $valid) {
                    $validator->errors()->add('subclass_id', __('Cette sous-classe ne correspond pas à la classe du personnage.'));
                }
            }

            $needsAsi = $class->features()
                ->wherePivot('level_required', $targetLevel)
                ->wherePivot('grants_asi', true)
                ->exists();

            $increases = $this->collect('ability_increases');

            if ($needsAsi) {
                $total = $increases->sum('amount');
                $distinct = $increases->pluck('ability_id')->unique()->count();

                if ($total !== 2 || $distinct !== $increases->count()) {
                    $validator->errors()->add(
                        'ability_increases',
                        __('Répartissez 2 points : +2 à une seule caractéristique, ou +1 à deux.'),
                    );
                }

                foreach ($increases as $increase) {
                    $current = $character->abilities->firstWhere('id', $increase['ability_id'])?->pivot->base_score ?? 10;

                    if ($current + $increase['amount'] > 20) {
                        $validator->errors()->add(
                            'ability_increases',
                            __('Une caractéristique ne peut pas dépasser 20.'),
                        );
                    }
                }
            } elseif ($increases->isNotEmpty()) {
                $validator->errors()->add(
                    'ability_increases',
                    __('Aucune amélioration de caractéristique n\'est disponible à ce niveau.'),
                );
            }

            $this->validateNewSpells($validator, $character, $targetLevel);
        });
    }

    /**
     * A spellcaster's level-up spell choices (PHB class tables): a wizard
     * adds exactly 2 spells to the spellbook, of a level they can cast at
     * the new level; a cleric or wizard reaching a level with one more
     * cantrip known picks exactly 1 new cantrip. Every pick must be on the
     * class's spell list and not already known.
     */
    private function validateNewSpells(Validator $validator, Character $character, int $targetLevel): void
    {
        $class = $character->characterClass;
        $knownIds = $character->spells->pluck('id');
        $classSpells = $class->spells()->get(['spells.id', 'spells.level'])->keyBy('id');

        $spellbookIds = $this->collect('spellbook_spells')->map(fn (mixed $id): int => (int) $id);
        $expectedSpellbook = $class->spellbook_spells_at_creation > 0 ? LevelUpCharacterAction::WIZARD_SPELLS_PER_LEVEL : 0;
        $maxSpellLevel = CharacterCalculator::maxSpellLevel($targetLevel);

        if ($spellbookIds->count() !== $expectedSpellbook) {
            $validator->errors()->add('spellbook_spells', $expectedSpellbook === 0
                ? __('No spellbook spells are learned at this level.')
                : __('Choose exactly :count new spells for the spellbook.', ['count' => $expectedSpellbook]));
        }

        foreach ($spellbookIds as $spellId) {
            $level = $classSpells->get($spellId)?->level;
            if ($level === null || $level < 1 || $level > $maxSpellLevel || $knownIds->contains($spellId)) {
                $validator->errors()->add('spellbook_spells', __('Each new spellbook spell must be a class spell of level 1 to :max that is not already known.', ['max' => $maxSpellLevel]));
                break;
            }
        }

        $cantripId = $this->input('cantrip_id');
        $needsCantrip = $class->spellcasting_ability_id !== null
            && CharacterCalculator::cantripsKnown($targetLevel) > CharacterCalculator::cantripsKnown($character->level);

        if ($needsCantrip && $cantripId === null) {
            $validator->errors()->add('cantrip_id', __('Choose one new cantrip at this level.'));
        } elseif (! $needsCantrip && $cantripId !== null) {
            $validator->errors()->add('cantrip_id', __('No new cantrip is learned at this level.'));
        } elseif ($cantripId !== null) {
            $isValidCantrip = $classSpells->get($this->integer('cantrip_id'))?->level === 0
                && ! $knownIds->contains($this->integer('cantrip_id'));
            if (! $isValidCantrip) {
                $validator->errors()->add('cantrip_id', __('The new cantrip must be a class cantrip that is not already known.'));
            }
        }
    }
}
