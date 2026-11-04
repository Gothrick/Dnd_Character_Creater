// Fetches for routes/api.php -> Route::prefix('auth').
import { apiFetch } from './client';

/**
 * POST /api/auth/register — create an account. Public, unlimited.
 * Does NOT return a token: the backend only replies with the created
 * user, so callers must follow up with login() to start a session.
 * @param {{ name: string, email: string, password: string, password_confirmation: string }} payload
 */
export function register(payload) {
  return apiFetch('/auth/register', { method: 'POST', body: payload, auth: false });
}

/**
 * POST /api/auth/login — exchange credentials for a Sanctum bearer token.
 * @param {{ email: string, password: string }} payload
 * @returns {Promise<{ user: object, token: string }>}
 */
export function login(payload) {
  return apiFetch('/auth/login', { method: 'POST', body: payload, auth: false });
}

/**
 * GET /api/auth/me — the authenticated user's own profile.
 * Used on app start to restore a session from a stored token.
 */
export function fetchCurrentUser() {
  return apiFetch('/auth/me');
}

/**
 * POST /api/auth/logout — revoke the token used for this request.
 */
export function logout() {
  return apiFetch('/auth/logout', { method: 'POST' });
}
