<?php

namespace App\Http\Requests;

use App\Models\Character;
use App\Models\Subclass;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateCharacterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'string', 'max:255'],
            'race_id' => ['sometimes', 'integer', 'exists:races,id'],
            'subrace_id' => ['sometimes', 'nullable', 'integer', 'exists:subraces,id'],
            'class_id' => ['sometimes', 'integer', 'exists:classes,id'],
            'subclass_id' => ['nullable', 'integer', 'exists:subclasses,id'],
            'background_id' => ['sometimes', 'integer', 'exists:backgrounds,id'],
            'level' => ['sometimes', 'integer', 'between:1,5'],
            'current_hp' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'alignment' => ['sometimes', 'nullable', 'string', 'max:255'],
            'appearance' => ['sometimes', 'nullable', 'string'],
            'personality_traits' => ['sometimes', 'nullable', 'string'],
            'ideals' => ['sometimes', 'nullable', 'string'],
            'bonds' => ['sometimes', 'nullable', 'string'],
            'flaws' => ['sometimes', 'nullable', 'string'],

            'ability_score_method' => ['sometimes', 'string', 'in:standard_array,point_buy,roll,manual'],
            'abilities' => ['sometimes', 'array'],
            'abilities.*.id' => ['required', 'integer', 'distinct', 'exists:abilities,id'],
            'abilities.*.base_score' => ['required', 'integer', 'between:1,20'],

            'draconic_ancestry_id' => ['nullable', 'integer', 'exists:draconic_ancestries,id'],
            'high_elf_cantrip_id' => ['nullable', 'integer', 'exists:spells,id'],
            'half_elf_ability_bonus_ability_ids' => ['sometimes', 'array'],
            'half_elf_ability_bonus_ability_ids.*' => ['integer', 'distinct', 'exists:abilities,id'],
            'fighting_style_id' => ['nullable', 'integer', 'exists:fighting_styles,id'],

            'skills' => ['sometimes', 'array'],
            'skills.*.id' => ['required', 'integer', 'distinct', 'exists:skills,id'],
            'skills.*.is_proficient' => ['required', 'boolean'],
            'skills.*.source' => ['sometimes', 'string', 'in:race,class,background'],
            'skills.*.expertise' => ['sometimes', 'boolean'],
            'expertise_tool_id' => ['nullable', 'integer', 'exists:tools,id'],

            'languages' => ['sometimes', 'array'],
            'languages.*' => ['integer', 'distinct', 'exists:languages,id'],
            'tools' => ['sometimes', 'array'],
            'tools.*' => ['integer', 'distinct', 'exists:tools,id'],
            'cantrips' => ['sometimes', 'array'],
            'cantrips.*' => ['integer', 'distinct', 'exists:spells,id'],
            'spellbook_spells' => ['sometimes', 'array'],
            'spellbook_spells.*' => ['integer', 'distinct', 'exists:spells,id'],

            'weapons' => ['sometimes', 'array'],
            'weapons.*.id' => ['required', 'integer', 'distinct', 'exists:weapons,id'],
            'weapons.*.quantity' => ['sometimes', 'integer', 'min:1'],
            'weapons.*.equipped' => ['sometimes', 'boolean'],
        ];
    }

    protected function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $character = Character::query()->whereKey($this->route('character'))->first();

            if ($character === null) {
                return;
            }

            $this->validateCurrentHitPoints($validator);

            $classId = $this->input('class_id', $character->class_id);
            $subclassId = $this->input('subclass_id', $character->subclass_id);

            if ($subclassId !== null && ! Subclass::query()
                ->whereKey($subclassId)
                ->where('class_id', $classId)
                ->exists()) {
                $validator->errors()->add(
                    'subclass_id',
                    __('La sous-classe ne correspond pas à la classe sélectionnée.'),
                );
            }
        });
    }

    /**
     * Current hit points can't exceed the maximum the character has right
     * now. Only checked against the requester's own character, so the
     * message never reveals another user's character (the controller 404s).
     */
    private function validateCurrentHitPoints(Validator $validator): void
    {
        if ($this->input('current_hp') === null || $validator->errors()->has('current_hp')) {
            return;
        }

        /** @var User $user */
        $user = $this->user();
        $character = $user->ownedCharacters()->whereKey($this->route('character'))->first();

        if ($character === null) {
            return;
        }

        $maxHitPoints = $character->maxHitPoints();

        if ($this->integer('current_hp') > $maxHitPoints) {
            $validator->errors()->add(
                'current_hp',
                __('Current hit points cannot exceed the maximum of :max.', ['max' => $maxHitPoints]),
            );
        }
    }
}
