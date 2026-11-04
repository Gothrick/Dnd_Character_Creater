<?php

use App\Models\User;
use App\Models\UserPreference;
use Laravel\Sanctum\Sanctum;

/**
 * These tests focus on preferences being loaded alongside the user on
 * connect (register/login/me), which is what backs "preferences load once
 * the user is connected" — the auth flow itself (validation, throttling,
 * password checks) has no prior coverage and is out of scope here.
 */
test('registering returns a user with no preferences yet', function () {
    $this->postJson('/api/auth/register', [
        'name' => 'Renaud Lavoie',
        'email' => 'renaud@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])
        ->assertCreated()
        ->assertJsonPath('user.preferences', null);
});

test('logging in returns the user preferences when they already exist', function () {
    $user = User::factory()->create(['password' => 'password']);
    UserPreference::factory()->for($user)->create([
        'theme' => 'moonlit-grove',
        'language' => 'fr',
    ]);

    $this->postJson('/api/auth/login', [
        'email' => $user->email,
        'password' => 'password',
    ])
        ->assertOk()
        ->assertJsonPath('user.preferences.theme', 'moonlit-grove')
        ->assertJsonPath('user.preferences.language', 'fr');
});

test('the authenticated profile endpoint includes preferences', function () {
    $user = User::factory()->create();
    UserPreference::factory()->for($user)->create(['theme' => 'arcane-night']);
    Sanctum::actingAs($user);

    $this->getJson('/api/auth/me')
        ->assertOk()
        ->assertJsonPath('user.preferences.theme', 'arcane-night');
});
