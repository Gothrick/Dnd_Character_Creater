<?php

use App\Models\Background;
use App\Models\Character;
use App\Models\CharacterClass;
use App\Models\Race;
use App\Models\Subrace;
use App\Models\User;
use App\Models\Weapon;
use Laravel\Sanctum\Sanctum;

beforeEach(fn () => $this->seed());

function weaponId(string $name): int
{
    return Weapon::query()->where('name', $name)->value('id');
}

/**
 * A seeded-reference character carrying the given weapons (by name).
 *
 * @param  array<int, string>  $weaponNames
 */
function armedCharacter(User $user, string $className, string $raceName, ?string $subraceName, array $weaponNames): Character
{
    $character = Character::factory()->create([
        'user_id' => $user->id,
        'race_id' => Race::query()->where('name', $raceName)->value('id'),
        'subrace_id' => $subraceName === null ? null : Subrace::query()->where('name', $subraceName)->value('id'),
        'class_id' => CharacterClass::query()->where('name', $className)->value('id'),
        'level' => 1,
    ]);

    $character->weapons()->sync(collect($weaponNames)->mapWithKeys(fn (string $name): array => [
        weaponId($name) => ['quantity' => 1, 'equipped' => false],
    ])->all());

    return $character;
}

/**
 * @return array<string, bool> weapon name => is_proficient, from the character response.
 */
function weaponProficiencies(mixed $response): array
{
    return collect($response->json('data.weapons'))->pluck('is_proficient', 'name')->all();
}

test('classes are seeded with their PHB armor and weapon proficiency summaries', function () {
    $classes = CharacterClass::query()->get()->keyBy('name');

    expect($classes['Fighter']->armor_proficiencies)->toBe('All armor, shields')
        ->and($classes['Fighter']->weapon_proficiencies)->toBe('Simple weapons, martial weapons')
        ->and($classes['Wizard']->armor_proficiencies)->toBeNull()
        ->and($classes['Wizard']->weapon_proficiencies)->toBe('Daggers, darts, slings, quarterstaffs, light crossbows');
});

test('class weapon proficiencies expand simple and martial categories', function () {
    $classes = CharacterClass::query()->with('weapons')->get()->keyBy('name');

    // 14 simple + 22 martial weapons are seeded.
    expect($classes['Fighter']->weapons)->toHaveCount(36)
        ->and($classes['Barbarian']->weapons)->toHaveCount(36)
        ->and($classes['Cleric']->weapons)->toHaveCount(14)
        // Simple weapons + hand crossbow, longsword, rapier, shortsword.
        ->and($classes['Rogue']->weapons)->toHaveCount(18)
        ->and($classes['Wizard']->weapons->pluck('name')->sort()->values()->all())
        ->toBe(['Dagger', 'Dart', 'Light Crossbow', 'Quarterstaff', 'Sling']);
});

test('a carried weapon is flagged proficient only when the class grants it', function () {
    $user = User::factory()->create();
    $character = armedCharacter($user, 'Wizard', 'Human', null, ['Dagger', 'Greatsword']);

    Sanctum::actingAs($user);

    $response = $this->getJson("/api/characters/{$character->id}")->assertOk();

    expect(weaponProficiencies($response))->toBe(['Dagger' => true, 'Greatsword' => false]);
});

test('racial and subracial weapon training grant proficiency', function () {
    $user = User::factory()->create();
    $dwarf = armedCharacter($user, 'Wizard', 'Dwarf', 'Hill Dwarf', ['Battleaxe', 'Longbow']);
    $woodElf = armedCharacter($user, 'Wizard', 'Elf', 'Wood Elf', ['Battleaxe', 'Longbow']);
    $drow = armedCharacter($user, 'Wizard', 'Elf', 'Drow', ['Rapier', 'Longbow']);

    Sanctum::actingAs($user);

    expect(weaponProficiencies($this->getJson("/api/characters/{$dwarf->id}")))->toBe(['Battleaxe' => true, 'Longbow' => false])
        ->and(weaponProficiencies($this->getJson("/api/characters/{$woodElf->id}")))->toBe(['Battleaxe' => false, 'Longbow' => true])
        ->and(weaponProficiencies($this->getJson("/api/characters/{$drow->id}")))->toBe(['Rapier' => true, 'Longbow' => false]);
});

test('the proficiencies list adds racial weapon training after the class summary', function () {
    $user = User::factory()->create();
    $character = armedCharacter($user, 'Wizard', 'Dwarf', 'Hill Dwarf', []);

    Sanctum::actingAs($user);

    $this->getJson("/api/characters/{$character->id}")
        ->assertOk()
        ->assertJsonPath('data.proficiencies.weapons', [
            'Daggers', 'darts', 'slings', 'quarterstaffs', 'light crossbows',
            'Battleaxe', 'Handaxe', 'Light Hammer', 'Warhammer',
        ]);
});

test('the dwarf race lists Dwarven Combat Training among its traits', function () {
    expect(Race::query()->where('name', 'Dwarf')->firstOrFail()->features->pluck('name'))
        ->toContain('Dwarven Combat Training');
});

test('the validate endpoint warns about, but never blocks, non-proficient weapons', function () {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $payload = [
        'race_id' => Race::query()->where('name', 'Human')->value('id'),
        'class_id' => CharacterClass::query()->where('name', 'Wizard')->value('id'),
        'background_id' => Background::query()->where('name', 'Acolyte')->value('id'),
    ];

    $warned = $this->postJson('/api/characters/validate', $payload + ['weapons' => [
        ['id' => weaponId('Greatsword'), 'quantity' => 1],
        ['id' => weaponId('Dagger'), 'quantity' => 1],
        ['id' => weaponId('Longbow'), 'quantity' => 1],
    ]])->assertOk();

    expect($warned->json('warnings.weapons'))->toBe([
        'Not proficient with: Greatsword, Longbow. They can still be used, but without the proficiency bonus on attack rolls.',
    ])->and($warned->json('errors'))->not->toHaveKey('weapons');

    $proficientOnly = $this->postJson('/api/characters/validate', $payload + ['weapons' => [
        ['id' => weaponId('Dagger'), 'quantity' => 1],
    ]])->assertOk();

    expect($proficientOnly->json('warnings'))->not->toHaveKey('weapons');
});

test('the reference endpoints expose each class, race and subrace proficient weapons', function () {
    Sanctum::actingAs(User::factory()->create());

    $wizard = collect($this->getJson('/api/references/classes')->assertOk()->json())->firstWhere('name', 'Wizard');
    $elf = collect($this->getJson('/api/references/races')->assertOk()->json())->firstWhere('name', 'Elf');
    $dwarf = collect($this->getJson('/api/references/races')->json())->firstWhere('name', 'Dwarf');

    expect(collect($wizard['weapons'])->pluck('name'))->toContain('Quarterstaff')->toHaveCount(5)
        ->and(collect($dwarf['weapons'])->pluck('name')->sort()->values()->all())->toBe(['Battleaxe', 'Handaxe', 'Light Hammer', 'Warhammer'])
        ->and(collect(collect($elf['subraces'])->firstWhere('name', 'Drow')['weapons'])->pluck('name')->sort()->values()->all())
        ->toBe(['Hand Crossbow', 'Rapier', 'Shortsword']);
});
