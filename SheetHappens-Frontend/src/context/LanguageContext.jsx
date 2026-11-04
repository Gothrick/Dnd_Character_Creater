// Applies the account's chosen interface language app-wide, and saves a
// change to the backend (PATCH /users/{user}/preferences) so it sticks
// across sessions — the same mechanism as ThemeContext, for the sibling
// `language` field on the same user_preferences row. Must be mounted inside
// <AuthProvider> — the active language is derived from
// `user.preferences.language`, so logging out (which clears `user`) falls
// back to the "en" default automatically, with no separate reset step needed.
import { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../translations/languages';
import { translate } from '../translations/translate';
import { translateReferenceValue } from '../translations/referenceData';
import { useAuth } from './AuthContext';

/**
 * React context holding the interface language; read it through {@link useLanguage}.
 *
 * @type {React.Context<object|null>}
 */
const LanguageContext = createContext(null);

/**
 * Provides the active language and the translation helpers to the app.
 * The language comes from the user's saved preferences (English by default). Must be inside an AuthProvider.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - The app.
 * @returns {JSX.Element} The context provider.
 */
export function LanguageProvider({ children }) {
  const { user, updatePreferences } = useAuth();
  const savedLanguage = user?.preferences?.language ?? DEFAULT_LANGUAGE;

  // Local state (rather than reading `savedLanguage` directly) so a pick can
  // apply optimistically and roll back if the save fails, without waiting
  // on a round trip just to repaint the UI.
  const [language, setLanguageState] = useState(savedLanguage);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLanguageState(savedLanguage);
  }, [savedLanguage]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  /**
   * Switches the language right away and saves it; rolls back if the save fails.
   *
   * @param {string} languageKey - Language to use, e.g. "fr".
   * @returns {Promise<void>}
   */
  async function setLanguage(languageKey) {
    const previousLanguage = language;
    setError(null);
    setLanguageState(languageKey);
    setIsSaving(true);

    try {
      await updatePreferences({ language: languageKey });
    } catch (caughtError) {
      setLanguageState(previousLanguage);
      setError(caughtError);
    } finally {
      setIsSaving(false);
    }
  }

  /**
   * Translates an interface string into the active language.
   *
   * @param {string} key - Dot-path key, e.g. "nav.home".
   * @param {object} [params] - Values for the {{name}} placeholders.
   * @returns {string|object|Array} The translated value.
   */
  function t(key, params) {
    return translate(language, key, params);
  }

  // Translates a single reference-data value (a race/class/subclass/
  // ability/skill/feature/weapon name, a feature description, a weapon
  // damage type, ...) fetched from the backend's /references/* or
  // /characters/{id} endpoints — see src/translations/referenceData for why
  // this is separate from t()/the dictionaries.
  /**
   * Translates a reference data value from the backend (race, class, skill name...).
   *
   * @param {string} category - Reference data category, e.g. "races".
   * @param {string} value - The English value from the API.
   * @returns {string} The translated value, or the original if there is no translation.
   */
  function tr(category, value) {
    return translateReferenceValue(language, category, value);
  }

  const value = { language, languages: LANGUAGES, setLanguage, isSaving, error, t, tr };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

// Convenience hook so components don't import useContext + LanguageContext everywhere.
/**
 * Gives access to the language context: language, languages, setLanguage, isSaving, error, t and tr.
 *
 * @returns {object} The language context value.
 * @throws {Error} If used outside a LanguageProvider.
 */
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a <LanguageProvider>');
  }
  return context;
}
