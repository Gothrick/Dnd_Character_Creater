// Display-only helpers for the Weapon reference list (GET /references/weapons
// -> WeaponSeeder's SRD categories: simple_melee, simple_ranged,
// martial_melee, martial_ranged). The API has no proficiency or "finesse"
// data on Weapon or Character, so there's deliberately no attack-bonus math
// here — see CharacterSheetPage's header comment for why the sheet shows a
// plain weapon list instead of a computed combat table.
import { translateReferenceValue } from '../translations/referenceData';

// category is a raw backend enum value ("simple_melee", ...), not human
// text, so both English and French need a display label — see
// src/translations/referenceData's `weaponCategories`.
/**
 * Translated label of a weapon category.
 *
 * @param {string} category - Backend category, e.g. "simple_melee".
 * @param {string} [languageKey=en] - Current UI language.
 * @returns {string} The display label.
 */
export function weaponCategoryLabel(category, languageKey = 'en') {
  return translateReferenceValue(languageKey, 'weaponCategories', category);
}

/**
 * Groups a flat weapon reference list by category, in the fixed PHB order
 * (simple before martial, melee before ranged) rather than API order.
 * @param {Array<{id: number, category: string}>} weapons
 * @param {string} [languageKey] - current UI language, for the group label.
 * @returns {Array<{category: string, label: string, weapons: Array}>}
 */
export function groupWeaponsByCategory(weapons, languageKey = 'en') {
  const order = ['simple_melee', 'simple_ranged', 'martial_melee', 'martial_ranged'];
  return order
    .map((category) => ({
      category,
      label: weaponCategoryLabel(category, languageKey),
      weapons: weapons.filter((weapon) => weapon.category === category),
    }))
    .filter((group) => group.weapons.length > 0);
}
