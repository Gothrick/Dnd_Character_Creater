// The interface languages the app knows how to render, and their full
// dictionaries, kept in one place so LanguageContext and the settings
// picker read the same data instead of duplicating it — mirrors how
// src/theme/palettes.js's THEMES array pairs each theme key with its data.
//
// Adding a language later means adding one dictionary (see
// src/translations/dictionaries/en for the shape to copy) and one entry
// below; nothing else in the translation system needs to change. A
// language's `name` is its own name for itself (e.g. "Français" even when
// the active UI language is English) and is never translated.
import en from './dictionaries/en';
import fr from './dictionaries/fr';

/**
 * Key of the language used when none is chosen or a translation is missing.
 *
 * @type {string}
 */
export const DEFAULT_LANGUAGE = 'en';

/**
 * Interface languages the app supports, with their name and dictionary.
 *
 * @type {Array<{key: string, name: string, dictionary: object}>}
 */
export const LANGUAGES = [
  { key: 'en', name: 'English', dictionary: en },
  { key: 'fr', name: 'Français', dictionary: fr },
];
