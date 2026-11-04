<?php

namespace App\Http\Requests;

use App\Models\User;
use App\Support\CharacterRuleValidator;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreCharacterRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255'],
            'race_id' => ['required', 'integer', 'exists:races,id'],
            'subrace_id' => ['nullable', 'integer', 'exists:subraces,id'],
            'class_id' => ['required', 'integer', 'exists:classes,id'],
            'subclass_id' => ['nullable', 'integer', 'exists:subclasses,id'],
            'background_id' => ['required', 'integer', 'exists:backgrounds,id'],
            'level' => ['sometimes', 'integer', 'between:1,5'],
            'alignment' => ['nullable', 'string', 'max:255'],
            'appearance' => ['nullable', 'string'],
            'personality_traits' => ['nullable', 'string'],
            'ideals' => ['nullable', 'string'],
            'bonds' => ['nullable', 'string'],
            'flaws' => ['nullable', 'string'],

            'ability_score_method' => ['required', 'string', 'in:standard_array,point_buy,roll,manual'],
            'abilities' => ['required', 'array', 'size:6'],
            'abilities.*.id' => ['required', 'integer', 'distinct', 'exists:abilities,id'],
            'abilities.*.base_score' => ['required', 'integer', 'between:1,20'],

            'draconic_ancestry_id' => ['nullable', 'integer', 'exists:draconic_ancestries,id'],
            'high_elf_cantrip_id' => ['nullable', 'integer', 'exists:spells,id'],
            'half_elf_ability_bonus_ability_ids' => ['sometimes', 'array'],
            'half_elf_ability_bonus_ability_ids.*' => ['integer', 'distinct', 'exists:abilities,id'],
            'fighting_style_id' => ['nullable', 'integer', 'exists:fighting_styles,id'],

            'skills' => ['required', 'array'],
            'skills.*.id' => ['required', 'integer', 'exists:skills,id'],
            'skills.*.is_proficient' => ['required', 'boolean'],
            'skills.*.source' => ['required', 'string', 'in:race,class,background'],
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
            /** @var User|null $user */
            $user = $this->user();
            $result = app(CharacterRuleValidator::class)->evaluate($this->all(), $user);

            foreach ($result['errors'] as $field => $messages) {
                foreach ($messages as $message) {
                    $validator->errors()->add($field, $message);
                }
            }
        });
    }
}
