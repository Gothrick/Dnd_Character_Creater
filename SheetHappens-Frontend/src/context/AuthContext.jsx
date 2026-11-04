// Holds the current user and exposes login/register/logout (plus the
// settings page's profile update and account deletion) to the whole app.
// This is the single source of truth ProtectedRoute and GuestRoute read
// from to decide whether a page is reachable.
import { createContext, startTransition, useCallback, useContext, useEffect, useState } from 'react';
import * as authApi from '../api/auth';
import * as usersApi from '../api/users';
import { getStoredToken, setStoredToken } from '../api/client';

/**
 * React context holding the session; read it through {@link useAuth}.
 *
 * @type {React.Context<object|null>}
 */
const AuthContext = createContext(null);

/**
 * Provides the current user and the session actions to the whole app.
 * On mount, restores the session from a saved token if there is one.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - The app.
 * @returns {JSX.Element} The context provider.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Starts true so routes can show a loading state instead of bouncing
  // an already-logged-in user to /login while we verify their token.
  const [isLoading, setIsLoading] = useState(true);

  // On first mount, try to restore a session from a token left in
  // localStorage by a previous visit.
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    authApi
      .fetchCurrentUser()
      .then((data) => setUser(data.user))
      .catch(() => {
        // Token is missing, expired, or revoked server-side — drop it.
        setStoredToken(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  /**
   * Logs in, saves the token and stores the user.
   *
   * @param {{email: string, password: string}} credentials - Login credentials.
   * @returns {Promise<object>} The logged-in user.
   * @throws {ApiError} If the credentials are rejected.
   */
  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  /**
   * Creates an account, then logs in with the same credentials.
   *
   * @param {object} payload - Signup fields (name, email, password, password_confirmation).
   * @returns {Promise<object>} The logged-in user.
   * @throws {ApiError} If the signup or the login fails.
   */
  const register = useCallback(
    async (payload) => {
      // AuthController::register only returns the created user, no
      // token, so we log in right after with the same credentials.
      await authApi.register(payload);
      return login({ email: payload.email, password: payload.password });
    },
    [login],
  );

  /**
   * Logs out on the server, then clears the local session even if that call failed.
   *
   * @returns {Promise<void>}
   */
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // The token may already be invalid — either way we still want to
      // clear the local session.
    }
    setStoredToken(null);
    setUser(null);
  }, []);

  // Kept here rather than in the settings page so the top bar's initials
  // and the dashboard greeting pick up a renamed user immediately.
  /**
   * Updates the user's profile and refreshes the stored user.
   *
   * @param {object} payload - Profile fields to change.
   * @returns {Promise<object>} The updated user.
   * @throws {ApiError} If the update is rejected.
   */
  const updateProfile = useCallback(
    async (payload) => {
      const data = await usersApi.updateUser(user.id, payload);
      setUser(data.user);
      return data.user;
    },
    [user],
  );

  // Kept here (rather than in the theme switcher itself) so the saved
  // preferences stay attached to `user` — the single object every consumer
  // (ThemeContext included) reads from, and that gets reset to null on logout.
  /**
   * Saves the user's preferences (theme, language) and keeps them on the stored user.
   *
   * @param {object} payload - Preferences to change, e.g. {theme: "ink-crimson"}.
   * @returns {Promise<object>} The saved preferences.
   * @throws {ApiError} If the save fails.
   */
  const updatePreferences = useCallback(
    async (payload) => {
      const data = await usersApi.updateUserPreferences(user.id, payload);
      setUser((previous) => ({ ...previous, preferences: data.preferences }));
      return data.preferences;
    },
    [user],
  );

  // The backend revokes every token of the deleted account, so there is
  // no logout call to make — just forget the local session. `onDeleted`
  // (typically a navigate() away from the protected settings page) runs in
  // the same transition as the sign-out: react-router's navigations are
  // transitions, so this is what makes both commit in one render instead
  // of <ProtectedRoute> seeing the signed-out user first and flashing /login.
  /**
   * Deletes the account, then clears the local session.
   *
   * @param {string} currentPassword - The user's password, required by the API.
   * @param {object} [options]
   * @param {function(): void} [options.onDeleted] - Run in the same transition as the sign-out (e.g. a redirect).
   * @returns {Promise<void>}
   * @throws {ApiError} If the password is wrong or the deletion fails.
   */
  const deleteAccount = useCallback(
    async (currentPassword, { onDeleted } = {}) => {
      await usersApi.deleteUser(user.id, currentPassword);
      setStoredToken(null);
      startTransition(() => {
        onDeleted?.();
        setUser(null);
      });
    },
    [user],
  );

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    register,
    logout,
    updateProfile,
    updatePreferences,
    deleteAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Convenience hook so components don't import useContext + AuthContext everywhere.
/**
 * Gives access to the session: user, isAuthenticated, isLoading and the auth actions.
 *
 * @returns {object} The auth context value.
 * @throws {Error} If used outside an AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an <AuthProvider>');
  }
  return context;
}
