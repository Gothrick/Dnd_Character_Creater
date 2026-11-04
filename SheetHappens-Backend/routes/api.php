<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CharacterController;
use App\Http\Controllers\Api\ReferenceController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\UserPreferenceController;
use App\Http\Middleware\SetLocaleFromUser;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (JSON)
|--------------------------------------------------------------------------
|
| Ces routes sont préfixées par /api et répondent en JSON.
| L'authentification est gérée par des tokens Laravel Sanctum :
| le client envoie l'en-tête « Authorization: Bearer {token} » obtenu
| via POST /api/auth/login. Les routes protégées utilisent la
| middleware « auth:sanctum ».
|
*/

// Routes publiques (inscription + connexion). Le throttle limite les
// tentatives par IP pour ralentir le brute force et le spam d'inscriptions.
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register'])
        ->middleware('throttle:10,1')
        ->name('api.auth.register');

    Route::post('login', [AuthController::class, 'login'])
        ->middleware('throttle:5,1')
        ->name('api.auth.login');
});

// Routes protégées : un token Sanctum valide est requis. SetLocaleFromUser
// doit s'exécuter après auth:sanctum pour connaître l'utilisateur et rendre
// les messages de violation de règles (CharacterRuleValidator) dans sa langue.
Route::middleware(['auth:sanctum', SetLocaleFromUser::class])->group(function () {
    Route::get('auth/me', [AuthController::class, 'me'])
        ->name('api.auth.me');

    Route::post('auth/logout', [AuthController::class, 'logout'])
        ->name('api.auth.logout');

    // Gestion du compte de l'utilisateur authentifié (modification / suppression).
    Route::patch('users/{user}', [UserController::class, 'update'])
        ->name('api.users.update');

    Route::delete('users/{user}', [UserController::class, 'destroy'])
        ->name('api.users.destroy');

    // Préférences d'interface (thème, langue) : ligne dédiée, distincte du
    // profil, créée au premier enregistrement.
    Route::patch('users/{user}/preferences', [UserPreferenceController::class, 'update'])
        ->name('api.users.preferences.update');

    Route::post('characters/validate', [CharacterController::class, 'validateDraft'])
        ->name('api.characters.validate');

    Route::apiResource('characters', CharacterController::class)
        ->except(['create', 'edit'])
        ->names('api.characters');

    Route::post('characters/{character}/level-up', [CharacterController::class, 'levelUp'])
        ->name('api.characters.level-up');

    Route::get('characters/{character}/level-preview', [CharacterController::class, 'levelPreview'])
        ->name('api.characters.level-preview');

    Route::prefix('references')->name('api.references.')->group(function () {
        Route::get('races', [ReferenceController::class, 'races'])->name('races');
        Route::get('subraces', [ReferenceController::class, 'subraces'])->name('subraces');
        Route::get('classes', [ReferenceController::class, 'classes'])->name('classes');
        Route::get('subclasses', [ReferenceController::class, 'subclasses'])->name('subclasses');
        Route::get('backgrounds', [ReferenceController::class, 'backgrounds'])->name('backgrounds');
        Route::get('abilities', [ReferenceController::class, 'abilities'])->name('abilities');
        Route::get('skills', [ReferenceController::class, 'skills'])->name('skills');
        Route::get('features', [ReferenceController::class, 'features'])->name('features');
        Route::get('languages', [ReferenceController::class, 'languages'])->name('languages');
        Route::get('tools', [ReferenceController::class, 'tools'])->name('tools');
        Route::get('draconic-ancestries', [ReferenceController::class, 'draconicAncestries'])->name('draconic-ancestries');
        Route::get('fighting-styles', [ReferenceController::class, 'fightingStyles'])->name('fighting-styles');
        Route::get('spells', [ReferenceController::class, 'spells'])->name('spells');
        Route::get('weapons', [ReferenceController::class, 'weapons'])->name('weapons');
    });
});
