<?php

use App\Models\Character;
use App\Models\User;
use App\Models\UserPreference;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;

function profilePayload(array $overrides = []): array
{
    return array_merge([
        'name' => 'Renaud Lavoie',
        'email' => 'renaud@example.com',
        'home_table' => 'The Copper Tankard, Thursdays 7pm',
    ], $overrides);
}

test('guests cannot update or delete an account', function () {
    $user = User::factory()->create();

    $this->patchJson("/api/users/{$user->id}", profilePayload())->assertUnauthorized();
    $this->deleteJson("/api/users/{$user->id}", ['current_password' => 'password'])->assertUnauthorized();
});

test('a user can update their name, email and home table', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$user->id}", profilePayload())
        ->assertOk()
        ->assertJsonPath('user.name', 'Renaud Lavoie')
        ->assertJsonPath('user.email', 'renaud@example.com')
        ->assertJsonPath('user.home_table', 'The Copper Tankard, Thursdays 7pm')
        ->assertJsonMissingPath('user.password');

    $this->assertDatabaseHas('users', [
        'id' => $user->id,
        'name' => 'Renaud Lavoie',
        'email' => 'renaud@example.com',
        'home_table' => 'The Copper Tankard, Thursdays 7pm',
    ]);
});

test('a profile update keeps the user\'s saved preferences in the response', function () {
    $user = User::factory()->create();
    UserPreference::factory()->for($user)->create(['theme' => 'ink-crimson']);
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$user->id}", profilePayload())
        ->assertOk()
        ->assertJsonPath('user.preferences.theme', 'ink-crimson');
});

test('a user can clear their home table by sending null', function () {
    $user = User::factory()->create(['home_table' => 'Old table']);
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$user->id}", profilePayload(['home_table' => null]))
        ->assertOk()
        ->assertJsonPath('user.home_table', null);

    expect($user->fresh()->home_table)->toBeNull();
});

test('a user can keep their current email address', function () {
    $user = User::factory()->create(['email' => 'same@example.com']);
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$user->id}", profilePayload(['email' => 'same@example.com']))
        ->assertOk();
});

test('updating the profile without a password keeps the existing password', function () {
    $user = User::factory()->create(['password' => 'original-password']);
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$user->id}", profilePayload(['password' => null]))->assertOk();

    expect(Hash::check('original-password', $user->fresh()->password))->toBeTrue();
});

test('a user can change their password with their current password and a matching confirmation', function () {
    $user = User::factory()->create(['password' => 'original-password']);
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$user->id}", profilePayload([
        'current_password' => 'original-password',
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
    ]))->assertOk();

    expect(Hash::check('new-password', $user->fresh()->password))->toBeTrue();
});

test('changing the password requires the correct current password', function (array $currentPassword) {
    $user = User::factory()->create(['password' => 'original-password']);
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$user->id}", profilePayload([
        ...$currentPassword,
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
    ]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('current_password');

    expect(Hash::check('original-password', $user->fresh()->password))->toBeTrue();
})->with([
    'missing current password' => [[]],
    'null current password' => [['current_password' => null]],
    'wrong current password' => [['current_password' => 'wrong-password']],
]);

test('profile updates are validated', function (array $overrides, string $field) {
    User::factory()->create(['email' => 'taken@example.com']);
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$user->id}", profilePayload($overrides))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);
})->with([
    'missing name' => [['name' => ''], 'name'],
    'name too long' => [['name' => str_repeat('a', 256)], 'name'],
    'missing email' => [['email' => ''], 'email'],
    'invalid email' => [['email' => 'not-an-email'], 'email'],
    'email already taken' => [['email' => 'taken@example.com'], 'email'],
    'home table too long' => [['home_table' => str_repeat('a', 256)], 'home_table'],
    'home table not a string' => [['home_table' => ['nope']], 'home_table'],
    'unconfirmed password' => [['password' => 'new-password', 'password_confirmation' => 'other'], 'password'],
]);

test('a user cannot update another user account', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create(['name' => 'Untouched']);
    Sanctum::actingAs($user);

    $this->patchJson("/api/users/{$otherUser->id}", profilePayload())->assertForbidden();

    expect($otherUser->fresh()->name)->toBe('Untouched');
});

test('a user can delete their account with the correct password', function () {
    $user = User::factory()->create(['password' => 'password']);
    $character = Character::factory()->create(['user_id' => $user->id]);
    $token = $user->createToken('api')->plainTextToken;

    $this->withToken($token)
        ->deleteJson("/api/users/{$user->id}", ['current_password' => 'password'])
        ->assertNoContent();

    $this->assertDatabaseMissing('users', ['id' => $user->id]);
    $this->assertDatabaseMissing('characters', ['id' => $character->id]);
    $this->assertDatabaseMissing('personal_access_tokens', ['tokenable_id' => $user->id]);
});

test('deleting an account requires the correct current password', function (?string $password) {
    $user = User::factory()->create(['password' => 'password']);
    Sanctum::actingAs($user);

    $this->deleteJson("/api/users/{$user->id}", ['current_password' => $password])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('current_password');

    $this->assertDatabaseHas('users', ['id' => $user->id]);
})->with([
    'missing password' => [null],
    'wrong password' => ['wrong-password'],
]);

test('a user cannot delete another user account', function () {
    $user = User::factory()->create(['password' => 'password']);
    $otherUser = User::factory()->create();
    Sanctum::actingAs($user);

    $this->deleteJson("/api/users/{$otherUser->id}", ['current_password' => 'password'])
        ->assertForbidden();

    $this->assertDatabaseHas('users', ['id' => $otherUser->id]);
});
