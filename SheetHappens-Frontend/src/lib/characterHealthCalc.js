// Display-only hit dice formatting. Hit point totals are computed by the
// backend (CharacterResource's `hit_points`), not here.

/**
 * Formats a character's hit dice pool, e.g. "3d8" for a level 3 Rogue.
 * @param {{ level?: number, class?: { hit_die?: string|number } }} character
 * @returns {string}
 */
export function formatHitDice(character) {
  const level = character.level || 1;
  const rawDie = character.class?.hit_die || 'd8';
  const dieString = String(rawDie).startsWith('d') ? rawDie : `d${rawDie}`;

  return `${level}${dieString}`;
}
