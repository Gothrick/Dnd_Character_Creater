// Small fetch wrapper shared by every file in src/api/.
// It centralises the three things every request to the Laravel API needs:
// building the full URL, attaching the Sanctum bearer token, and turning
// non-2xx responses into a single, predictable error type.

// Falls back to the local Laravel dev server if VITE_API_URL isn't set.
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

// The backend issues a Sanctum "personal access token" on login (see
// AuthController::login). We keep it in localStorage so the session
// survives a page refresh, and send it back as "Authorization: Bearer …".
const TOKEN_STORAGE_KEY = 'sheethappens_token';

/**
 * Reads the Sanctum bearer token saved after login.
 *
 * @returns {string|null} The stored token, or null when the user is logged out.
 */
export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

/**
 * Saves the Sanctum bearer token, or clears it when given a falsy value (logout).
 *
 * @param {string|null} token - The token to store, or null/empty to remove it.
 * @returns {void}
 */
export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

// Thrown for any non-2xx API response so callers can catch one error type
// and still read the HTTP status and Laravel's validation error bag.
/**
 * Error thrown by {@link apiFetch} for any failed API call.
 *
 * @param {string} message - Human-readable error message.
 * @param {number} status - HTTP status code (0 when the server couldn't be reached).
 * @param {Object<string, string[]>} [errors] - Laravel validation errors, keyed by field name.
 */
export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    // Laravel validation errors: { field: ['message', ...], ... }
    this.errors = errors ?? null;
  }
}

/**
 * Call the Laravel JSON API.
 *
 * @param {string} path - endpoint path starting with "/", e.g. "/auth/login".
 * @param {object} [options]
 * @param {string} [options.method] - HTTP method, defaults to "GET".
 * @param {object} [options.body] - plain object, sent as JSON.
 * @param {boolean} [options.auth] - attach the bearer token, defaults to true.
 * @param {object} [options.headers] - extra headers to merge in.
 */
export async function apiFetch(path, options = {}) {
  const { method = 'GET', body, auth = true, headers = {} } = options;

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // fetch() itself throws (not a non-2xx response) when the server can't
    // be reached at all: it's down, the URL is wrong, or CORS blocked it.
    // Surface that distinctly instead of letting callers guess why.
    throw new ApiError(
      `Couldn't reach the API at ${API_BASE_URL}. Make sure the backend is running and VITE_API_URL is set correctly.`,
      0,
    );
  }

  // Some endpoints (logout, delete) reply "204 No Content".
  if (response.status === 204) {
    return null;
  }

  // Responses are always expected to be JSON, but guard against an empty
  // body anyway (e.g. a network proxy error page).
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    // A 5xx body is often a raw stack trace (APP_DEBUG=true locally) —
    // not something to show a user. Every other status carries a message
    // written for humans (validation errors, "auth.failed", etc).
    const message =
      response.status >= 500
        ? 'The server ran into a problem. Please try again in a moment.'
        : data?.message || `Request failed with status ${response.status}.`;

    throw new ApiError(message, response.status, data?.errors);
  }

  return data;
}
