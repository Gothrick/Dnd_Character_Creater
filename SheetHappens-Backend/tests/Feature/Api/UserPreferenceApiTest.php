<?php

use App\Models\User;
use App\Models\UserPreference;
use Laravel\Sanctum\Sanctum;

test('guests cannot update preferences', function () {
    $user = User::factory()->create();

    $this->patchJson("/api/users/{$user->id}/preferences", ['theme' => 'ink-crimson'])
        ->assertUnauthorized();
});

test('a user can set their preferences for the first time', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    expect($user->preferences)->toBeNull();

    $this->patchJson("/api/users/{$user->id}/preferences", [
        'theme' => 'ink-crimson',
        'language' => 'fr',
    ])
        ->assertOk()
        ->assertJsonPath('preferences.theme', 'ink-crimson')
        ->assertJsonPath('preferences.language', 'fr');

    $this->assertDatabaseHas('user_preferences', [
        'user_id' => $user->id,
        'theme' => 'ink-crimson',
        'language' => 'fr',
    ]);
});

test('a user can update only one preference and keep the other unchanged', function () {
    $user = User::factory()->create();
    UserPreference::factory()->for($user)->create([
        'theme' => 'parchment-day',
        'language' => 'en',
    ]);
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$user->id}/preferences", ['theme' => 'moonlit-grove'])
        ->assertOk()
        ->assertJsonPath('preferences.theme', 'moonlit-grove')
        ->assertJsonPath('preferences.language', 'en');

    expect($user->preferences()->first())
        ->theme->toBe('moonlit-grove')
        ->language->toBe('en');
});

test('a user can clear a preference by sending null', function () {
    $user = User::factory()->create();
    UserPreference::factory()->for($user)->create(['theme' => 'arcane-night']);
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$user->id}/preferences", ['theme' => null])
        ->assertOk()
        ->assertJsonPath('preferences.theme', null);

    expect($user->preferences()->first()->theme)->toBeNull();
});

test('preferences are validated against the known theme and language lists', function (array $overrides, string $field) {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$user->id}/preferences", $overrides)
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);
})->with([
    'unknown theme' => [['theme' => 'not-a-theme'], 'theme'],
    'unknown language' => [['language' => 'de'], 'language'],
]);

test('a user cannot update another user preferences', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    UserPreference::factory()->for($otherUser)->create(['theme' => 'parchment-day']);
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$otherUser->id}/preferences", ['theme' => 'ink-crimson'])
        ->assertForbidden();

    expect($otherUser->preferences()->first()->theme)->toBe('parchment-day');
});
