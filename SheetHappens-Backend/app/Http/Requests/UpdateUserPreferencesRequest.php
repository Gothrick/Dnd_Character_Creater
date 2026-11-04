<?php

namespace App\Http\Requests;

use App\Models\UserPreference;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validation de la mise à jour des préférences utilisateur.
 *
 * Chaque champ est optionnel (« sometimes ») : seuls les champs envoyés
 * sont modifiés, les autres conservent leur valeur actuelle. La liste des
 * valeurs acceptées vit sur UserPreference::THEMES / ::LANGUAGES, seul
 * endroit à modifier pour ajouter un thème ou une langue. La vérification
 * « seules ses propres préférences » est faite dans le contrôleur (403).
 */
class UpdateUserPreferencesRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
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
            'theme' => ['sometimes', 'nullable', 'string', Rule::in(UserPreference::THEMES)],
            'language' => ['sometimes', 'nullable', 'string', Rule::in(UserPreference::LANGUAGES)],
        ];
    }
}
