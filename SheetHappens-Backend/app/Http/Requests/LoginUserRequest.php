<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Validation de la connexion (courriel + mot de passe).
 *
 * Seules les contraintes de format sont vérifiées ici : l'existence du
 * compte et la justesse du mot de passe sont contrôlées par le
 * contrôleur via Auth::attempt() afin de renvoyer un message d'erreur
 * unique (401) sans révéler quel champ est incorrect.
 */
class LoginUserRequest extends FormRequest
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
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ];
    }
}
