// Fetches for routes/api.php -> Route::apiResource('characters', ...).
// Every route is scoped server-side to the authenticated user's own
// characters (see CharacterController::ownedCharacters).
import { apiFetch } from './client';

/**
 * GET /api/characters — paginated list of the current user's characters.
 * @param {{ page?: number, per_page?: number }} [params]
 */
export function getCharacters(params = {}) {
  const query = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined)),
  ).toString();

  return apiFetch(`/characters${query ? `?${query}` : ''}`);
}

/**
 * GET /api/characters/{character}
 * @param {number} characterId
 */
export function getCharacter(characterId) {
  return apiFetch(`/characters/${characterId}`);
}

/**
 * POST /api/characters — create a new character for the current user.
 * @param {object} payload - see StoreCharacterRequest for the expected shape.
 */
export function createCharacter(payload) {
  return apiFetch('/characters', { method: 'POST', body: payload });
}

/**
 * POST /api/characters/validate — validate a not-yet-created character's
 * choices against the Player's Handbook rules without saving it, so the
 * wizard can flag violations (see CharacterRuleValidator) before the player
 * ever submits. Same request shape as createCharacter's payload.
 * @param {object} payload
 * @returns {Promise<{errors: string[], warnings: string[]}>}
 */
export function validateCharacter(payload) {
  return apiFetch('/characters/validate', { method: 'POST', body: payload });
}

/**
 * PATCH /api/characters/{character}
 * @param {number} characterId
 * @param {object} payload - see UpdateCharacterRequest for the expected shape.
 */
export function updateCharacter(characterId, payload) {
  return apiFetch(`/characters/${characterId}`, { method: 'PATCH', body: payload });
}

/**
 * DELETE /api/characters/{character}
 * @param {number} characterId
 */
export function deleteCharacter(characterId) {
  return apiFetch(`/characters/${characterId}`, { method: 'DELETE' });
}

/**
 * POST /api/characters/{character}/level-up
 * @param {number} characterId
 * @param {object} [choices] - { subclass_id?, ability_increases? } — see LevelUpCharacterRequest.
 */
export function levelUpCharacter(characterId, choices = {}) {
  return apiFetch(`/characters/${characterId}/level-up`, { method: 'POST', body: choices });
}

/**
 * GET /api/characters/{character}/level-preview
 * @param {number} characterId
 */
export function getLevelPreview(characterId) {
  return apiFetch(`/characters/${characterId}/level-preview`);
}
