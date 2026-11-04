<?php

namespace App\Support;

/**
 * Cleric domain spells: always prepared, and not counted against the
 * number of spells the cleric prepares. Only Life Domain is available in
 * this app (it's the domain picked at level 1); the PHB grants its spells
 * at cleric levels 1, 3 and 5.
 */
final class DomainSpells
{
    /**
     * @var array<string, array<int, array<int, string>>> domain => cleric level => spell names
     */
    private const DOMAIN_SPELLS = [
        'Life Domain' => [
            1 => ['Bless', 'Cure Wounds'],
            3 => ['Lesser Restoration', 'Spiritual Weapon'],
            5 => ['Beacon of Hope', 'Revivify'],
        ],
    ];

    /**
     * Names of the domain spells a cleric of this domain has at a level.
     *
     * @return array<int, string>
     */
    public static function namesFor(?string $domainName, int $level): array
    {
        $byLevel = self::DOMAIN_SPELLS[$domainName] ?? [];

        return collect($byLevel)
            ->filter(fn (array $names, int $requiredLevel): bool => $requiredLevel <= $level)
            ->flatten()
            ->values()
            ->all();
    }
}
