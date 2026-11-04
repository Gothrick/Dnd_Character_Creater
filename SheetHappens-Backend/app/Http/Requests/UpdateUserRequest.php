<?php

namespace App\Http\Requests;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

/**
 * Validation de la modification du compte utilisateur.
 *
 * Le nom et le courriel sont obligatoires (formulaire complet envoyé par
 * l'interface). La table de jeu habituelle (« home_table ») est
 * optionnelle et peut être vidée en envoyant null. Le mot de passe est
 * optionnel : il n'est mis à jour que s'il est fourni, accompagné de sa
 * confirmation et du mot de passe courant (« current_password ») — un
 * token volé ne suffit donc pas pour prendre le contrôle du compte. La
 * vérification « seul son propre compte » est faite dans le contrôleur (403).
 */
class UpdateUserRequest extends FormRequest
{
    use PasswordValidationRules, ProfileValidationRules;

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
        /** @var User $user Compte lié à la route (users/{user}). */
        $user = $this->route('user');

        return [
            'name' => $this->nameRules(),
            'email' => $this->emailRules($user->id),
            'home_table' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', Password::default(), 'confirmed'],
            // Exigé seulement quand un nouveau mot de passe est fourni.
            'current_password' => ['nullable', 'required_with:password', 'string', 'current_password'],
        ];
    }
}
