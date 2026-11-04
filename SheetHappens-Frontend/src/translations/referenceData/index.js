// Translates Player's Handbook reference data (race/class/subclass/ability/
// skill/feature/weapon names and feature descriptions) that comes from the
// backend's GET /references/* and GET /characters/{id} endpoints, which only
// ever return English — the seeders under
// SheetHappens-Backend/database/seeders have no language column, and rows
// have no slug, so this maps the exact seeded English string to its French
// copy. This is deliberately separate from src/translations/dictionaries
// (static UI chrome): reference data is keyed by value, not by a dot-path
// key, since the same English name can appear on any page that renders it.
import en from './en';
import fr from './fr';

const REFERENCE_DICTIONARIES = { en, fr };

/**
 * Look up the translation of a single reference-data value (a race name, a
 * skill name, a feature description, ...) for the given UI language and
 * category. Falls back to the original (English) value when the language,
 * category, or specific value has no entry — so reference data added to a
 * seeder without a matching translation still renders instead of breaking.
 * @param {string} languageKey - e.g. "en" or "fr".
 * @param {string} category - e.g. "races", "skills", "featureDescriptions".
 * @param {string|null|undefined} value - the raw English value from the API.
 * @returns {string}
 */
export function translateReferenceValue(languageKey, category, value) {
  if (!value) return value;
  return REFERENCE_DICTIONARIES[languageKey]?.[category]?.[value] ?? value;
}
