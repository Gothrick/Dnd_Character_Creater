<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DeleteUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;

/**
 * Gestion du compte utilisateur (modification / suppression).
 *
 * Chaque utilisateur ne peut agir que sur SON propre compte : toute
 * requête visant un autre identifiant est refusée avec 403. Les routes
 * sont en outre protégées par la middleware « auth:sanctum » (401 pour
 * les invités) ; le changement de mot de passe et la suppression exigent
 * le mot de passe courant.
 */
class UserController extends Controller
{
    /**
     * Mettre à jour le compte de l'utilisateur authentifié.
     *
     * PATCH /api/users/{user}
     */
    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        /** @var User $currentUser */
        $currentUser = $request->user();

        if (! $currentUser->is($user)) {
            return response()->json([
                'message' => __('Vous ne pouvez modifier que votre propre compte.'),
            ], 403);
        }

        // « current_password » ne sert qu'à la validation : ce n'est pas une colonne.
        $data = $request->safe()->except('current_password');

        // Un mot de passe absent (null) ne doit pas écraser le hachage existant.
        if (($data['password'] ?? null) === null) {
            unset($data['password']);
        }

        // Le cast « hashed » du modèle re-hache automatiquement le nouveau mot de passe.
        $user->update($data);

        // Chargées comme sur les autres routes qui renvoient « user » (voir
        // AuthController) : sans ça, le frontend perdrait le thème choisi de
        // son état local à chaque sauvegarde du profil.
        return response()->json(['user' => $user->fresh()->load('preferences')]);
    }

    /**
     * Supprimer le compte de l'utilisateur authentifié.
     *
     * DELETE /api/users/{user} — exige « current_password » correct.
     * Les personnages du compte sont supprimés en cascade
     * (characters.user_id ON DELETE CASCADE).
     */
    public function destroy(DeleteUserRequest $request, User $user): JsonResponse
    {
        /** @var User $currentUser */
        $currentUser = $request->user();

        if (! $currentUser->is($user)) {
            return response()->json([
                'message' => __('Vous ne pouvez supprimer que votre propre compte.'),
            ], 403);
        }

        // Les tokens d'accès du compte sont révoqués avant la suppression.
        $user->tokens()->delete();
        $user->delete();

        return response()->json(null, 204);
    }
}
