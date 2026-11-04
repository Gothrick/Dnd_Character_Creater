<?php

namespace Database\Seeders;

use App\Models\CharacterClass;
use App\Models\Race;
use App\Models\Subrace;
use App\Models\Weapon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;

class WeaponProficiencySeeder extends Seeder
{
    /**
     * PHB weapon proficiencies per class: whole categories ("simple",
     * "martial") and/or individual weapons.
     *
     * @var array<string, array{categories: array<int, string>, weapons: array<int, string>}>
     */
    private const CLASSES = [
        'Barbarian' => ['categories' => ['simple', 'martial'], 'weapons' => []],
        'Cleric' => ['categories' => ['simple'], 'weapons' => []],
        'Fighter' => ['categories' => ['simple', 'martial'], 'weapons' => []],
        'Rogue' => ['categories' => ['simple'], 'weapons' => ['Hand Crossbow', 'Longsword', 'Rapier', 'Shortsword']],
        'Wizard' => ['categories' => [], 'weapons' => ['Dagger', 'Dart', 'Sling', 'Quarterstaff', 'Light Crossbow']],
    ];

    /**
     * Racial weapon training: Dwarven Combat Training.
     *
     * @var array<string, array<int, string>>
     */
    private const RACES = [
        'Dwarf' => ['Battleaxe', 'Handaxe', 'Light Hammer', 'Warhammer'],
    ];

    /**
     * Subracial weapon training: Elf Weapon Training and Drow Weapon Training.
     *
     * @var array<string, array<int, string>>
     */
    private const SUBRACES = [
        'High Elf' => ['Longsword', 'Shortsword', 'Shortbow', 'Longbow'],
        'Wood Elf' => ['Longsword', 'Shortsword', 'Shortbow', 'Longbow'],
        'Drow' => ['Rapier', 'Shortsword', 'Hand Crossbow'],
    ];

    /**
     * Seed the class/race/subrace weapon proficiency pivots. Requires the
     * classes, races, subraces and weapons to be seeded first.
     */
    public function run(): void
    {
        $weapons = Weapon::all();

        foreach (self::CLASSES as $className => $grants) {
            $weaponIds = $weapons
                ->filter(fn (Weapon $weapon): bool => in_array(explode('_', $weapon->category)[0], $grants['categories'], true))
                ->pluck('id')
                ->merge($this->weaponIds($weapons, $grants['weapons']))
                ->unique()
                ->values();

            CharacterClass::query()->where('name', $className)->firstOrFail()->weapons()->sync($weaponIds);
        }

        foreach (self::RACES as $raceName => $weaponNames) {
            Race::query()->where('name', $raceName)->firstOrFail()->weapons()->sync($this->weaponIds($weapons, $weaponNames));
        }

        foreach (self::SUBRACES as $subraceName => $weaponNames) {
            Subrace::query()->where('name', $subraceName)->firstOrFail()->weapons()->sync($this->weaponIds($weapons, $weaponNames));
        }
    }

    /**
     * @param  Collection<int, Weapon>  $weapons
     * @param  array<int, string>  $names
     * @return Collection<int, int>
     */
    private function weaponIds(Collection $weapons, array $names): Collection
    {
        return collect($names)->map(fn (string $name): int => $weapons->firstWhere('name', $name)->id);
    }
}
