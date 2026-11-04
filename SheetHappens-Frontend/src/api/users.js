// Fetches for routes/api.php -> users/{user}. The backend only lets a user
// act on their own account (UserController replies 403 otherwise).
import { apiFetch } from './client';

/**
 * PATCH /api/users/{user} — update the current user's profile.
 * @param {number} userId
 * @param {{ name: string, email: string, home_table?: string|null }} payload
 * @returns {Promise<{ user: object }>}
 */
export function updateUser(userId, payload) {
  return apiFetch(`/users/${userId}`, { method: 'PATCH', body: payload });
}

/**
 * DELETE /api/users/{user} — delete the account and every saved character.
 * @param {number} userId
 * @param {string} currentPassword - re-checked server-side (422 if wrong).
 */
export function deleteUser(userId, currentPassword) {
  return apiFetch(`/users/${userId}`, { method: 'DELETE', body: { current_password: currentPassword } });
}

/**
 * PATCH /api/users/{user}/preferences — create or update the current user's
 * interface preferences (theme, language). Only the fields sent are changed.
 * @param {number} userId
 * @param {{ theme?: string|null, language?: string|null }} payload
 * @returns {Promise<{ preferences: object }>}
 */
export function updateUserPreferences(userId, payload) {
  return apiFetch(`/users/${userId}/preferences`, { method: 'PATCH', body: payload });
}
