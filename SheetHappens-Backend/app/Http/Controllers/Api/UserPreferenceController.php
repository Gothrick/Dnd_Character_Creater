<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateUserPreferencesRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;

/**
 * Gestion des préférences d'interface de l'utilisateur authentifié
 * (thème, langue, et toute préférence future — voir UserPreference).
 *
 * Chaque utilisateur ne peut agir que sur SES propres préférences : toute
 * requête visant un autre identifiant est refusée avec 403. La route est
 * protégée par la middleware « auth:sanctum » (401 pour les invités).
 */
class UserPreferenceController extends Controller
{
    /**
     * Créer ou mettre à jour les préférences du compte authentifié.
     *
     * PATCH /api/users/{user}/preferences
     *
     * La ligne « user_preferences » est créée au premier appel (aucune
     * n'existe par défaut à l'inscription) puis mise à jour ensuite ;
     * seuls les champs envoyés sont modifiés.
     */
    public function update(UpdateUserPreferencesRequest $request, User $user): JsonResponse
    {
        /** @var User $currentUser */
        $currentUser = $request->user();

        if (! $currentUser->is($user)) {
            return response()->json([
                'message' => __('Vous ne pouvez modifier que vos propres préférences.'),
            ], 403);
        }

        $preferences = $user->preferences()->updateOrCreate([], $request->validated());

        return response()->json(['preferences' => $preferences]);
    }
}
