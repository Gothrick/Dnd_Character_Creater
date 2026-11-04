<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginUserRequest;
use App\Http\Requests\RegisterUserRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Authentification de l'API (courriel + mot de passe).
 *
 * - POST /api/auth/register : création d'un compte (illimitée), 201.
 * - POST /api/auth/login    : connexion, renvoie un token Sanctum.
 * - GET  /api/auth/me       : profil de l'utilisateur authentifié.
 * - POST /api/auth/logout   : révocation du token utilisé pour la requête.
 */
class AuthController extends Controller
{
    /**
     * Créer un nouveau compte utilisateur.
     *
     * Le mot de passe est haché automatiquement par le cast « hashed »
     * du modèle User (bcrypt, coût défini par BCRYPT_ROUNDS).
     */
    public function register(RegisterUserRequest $request): JsonResponse
    {
        $user = User::create($request->validated());

        // Aucune préférence n'existe encore : « preferences » vaut null
        // jusqu'au premier PATCH /users/{user}/preferences.
        return response()->json(['user' => $user->load('preferences')], 201);
    }

    /**
     * Authentifier l'utilisateur et émettre un token d'accès.
     *
     * En cas d'échec, une seule réponse générique (401) est renvoyée :
     * elle ne révèle pas si le courriel existe ou si c'est le mot de
     * passe qui est incorrect.
     */
    public function login(LoginUserRequest $request): JsonResponse
    {
        if (! Auth::attempt($request->only(['email', 'password']))) {
            return response()->json([
                'message' => __('auth.failed'),
            ], 401);
        }

        /** @var User $user */
        $user = Auth::user();

        // Un token est émis par connexion : plusieurs appareils peuvent
        // rester connectés simultanément (un token par appareil).
        $token = $user->createToken('api')->plainTextToken;

        return response()->json([
            'user' => $user->load('preferences'),
            'token' => $token,
        ]);
    }

    /**
     * Renvoyer le profil de l'utilisateur authentifié.
     *
     * Les préférences (thème, langue) sont chargées ici : le frontend les
     * reçoit avec le profil dès la connexion, sans appel supplémentaire.
     */
    public function me(): JsonResponse
    {
        /** @var User $user */
        $user = Auth::user();

        return response()->json(['user' => $user->load('preferences')]);
    }

    /**
     * Déconnecter : révoquer le token utilisé pour cette requête.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json(null, 204);
    }
}
