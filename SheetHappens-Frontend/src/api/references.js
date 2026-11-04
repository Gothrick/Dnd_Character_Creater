// Fetches for routes/api.php -> Route::prefix('references').
// Read-only Player's Handbook data (races, classes, etc.) used by the
// character creation wizard. Values rarely change, so callers are free
// to cache these results instead of re-fetching on every page.
import { apiFetch } from './client';

/** GET /api/references/races */
export function getRaces() {
  return apiFetch('/references/races');
}

/** GET /api/references/classes */
export function getClasses() {
  return apiFetch('/references/classes');
}

/** GET /api/references/subclasses */
export function getSubclasses() {
  return apiFetch('/references/subclasses');
}

/** GET /api/references/abilities */
export function getAbilities() {
  return apiFetch('/references/abilities');
}

/** GET /api/references/skills */
export function getSkills() {
  return apiFetch('/references/skills');
}

/** GET /api/references/features */
export function getFeatures() {
  return apiFetch('/references/features');
}

/** GET /api/references/weapons */
export function getWeapons() {
  return apiFetch('/references/weapons');
}

/** GET /api/references/backgrounds */
export function getBackgrounds() {
  return apiFetch('/references/backgrounds');
}

/** GET /api/references/subraces */
export function getSubraces() {
  return apiFetch('/references/subraces');
}

/** GET /api/references/languages */
export function getLanguages() {
  return apiFetch('/references/languages');
}

/** GET /api/references/tools */
export function getTools() {
  return apiFetch('/references/tools');
}

/** GET /api/references/draconic-ancestries */
export function getDraconicAncestries() {
  return apiFetch('/references/draconic-ancestries');
}

/** GET /api/references/fighting-styles */
export function getFightingStyles() {
  return apiFetch('/references/fighting-styles');
}

/** GET /api/references/spells */
export function getSpells() {
  return apiFetch('/references/spells');
}
