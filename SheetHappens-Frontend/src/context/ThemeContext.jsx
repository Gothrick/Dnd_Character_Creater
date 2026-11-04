// Applies the account's chosen colour palette app-wide, and saves a change
// to the backend (PATCH /users/{user}/preferences) so it sticks across
// sessions. Must be mounted inside <AuthProvider> — the active palette is
// derived from `user.preferences.theme`, so logging out (which clears
// `user`) falls back to the "parchment-day" default automatically, with no
// separate reset step needed.
import { createContext, useContext, useEffect, useState } from 'react';
import { applyTheme, DEFAULT_THEME, THEMES } from '../theme/palettes';
import { useAuth } from './AuthContext';

/**
 * React context holding the colour theme; read it through {@link useTheme}.
 *
 * @type {React.Context<object|null>}
 */
const ThemeContext = createContext(null);

/**
 * Applies the user's saved colour theme (or the default one) and provides a way to change it.
 * Must be inside an AuthProvider.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - The app.
 * @returns {JSX.Element} The context provider.
 */
export function ThemeProvider({ children }) {
  const { user, updatePreferences } = useAuth();
  const savedTheme = user?.preferences?.theme ?? DEFAULT_THEME;

  // Local state (rather than reading `savedTheme` directly) so a pick can
  // apply optimistically and roll back if the save fails, without waiting
  // on a round trip just to repaint the UI.
  const [pendingTheme, setPendingTheme] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    applyTheme(pendingTheme ?? savedTheme);
  }, [pendingTheme, savedTheme]);

  /**
   * Applies a theme right away and saves it; rolls back if the save fails.
   *
   * @param {string} themeKey - Theme to use, e.g. "ink-crimson".
   * @returns {Promise<void>}
   */
  async function setTheme(themeKey) {
    const previousTheme = pendingTheme ?? savedTheme;
    setError(null);
    setPendingTheme(themeKey);
    setIsSaving(true);

    try {
      await updatePreferences({ theme: themeKey });
      setPendingTheme(null);
    } catch (caughtError) {
      setPendingTheme(previousTheme);
      setError(caughtError);
    } finally {
      setIsSaving(false);
    }
  }

  const activeTheme = pendingTheme ?? savedTheme;
  const value = { theme: activeTheme, themes: THEMES, setTheme, isSaving, error };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// Convenience hook so components don't import useContext + ThemeContext everywhere.
/**
 * Gives access to the theme context: theme, themes, setTheme, isSaving and error.
 *
 * @returns {object} The theme context value.
 * @throws {Error} If used outside a ThemeProvider.
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a <ThemeProvider>');
  }
  return context;
}
