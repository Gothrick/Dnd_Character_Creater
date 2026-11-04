import { DEFAULT_LANGUAGE, LANGUAGES } from './languages';

/**
 * Finds the dictionary of a language, or the default language's one if the key is unknown.
 *
 * @param {string} languageKey - Language key, e.g. "en" or "fr".
 * @returns {object} The language's dictionary.
 */
function dictionaryFor(languageKey) {
  const language = LANGUAGES.find((candidate) => candidate.key === languageKey) ?? LANGUAGES.find((candidate) => candidate.key === DEFAULT_LANGUAGE);
  return language.dictionary;
}

/**
 * Reads a nested value from a dictionary with a dot path.
 *
 * @param {object} dictionary - The dictionary to search.
 * @param {string} path - Dot-separated key, e.g. "settings.language.title".
 * @returns {*} The value found, or undefined.
 */
function lookup(dictionary, path) {
  return path.split('.').reduce((value, segment) => (value && typeof value === 'object' ? value[segment] : undefined), dictionary);
}

/**
 * Replaces the {{name}} placeholders of a string with the matching params.
 * Unknown placeholders are left as they are.
 *
 * @param {string} template - The string with placeholders.
 * @param {Object<string, (string|number)>} [params] - Values for the placeholders.
 * @returns {string} The filled-in string.
 */
function interpolate(template, params) {
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (match, name) => (name in params ? String(params[name]) : match));
}

/**
 * Resolve a dot-path key (e.g. "settings.language.title") against the given
 * language's dictionary, falling back to the default language's copy, then
 * to the key itself if the string exists in neither — so a missing
 * translation shows an identifiable placeholder instead of crashing.
 * @param {string} languageKey
 * @param {string} key
 * @param {Record<string, string|number>} [params] - `{{name}}` placeholders in the string are replaced from this.
 * @returns {string|object|Array}
 */
export function translate(languageKey, key, params) {
  const raw = lookup(dictionaryFor(languageKey), key) ?? lookup(dictionaryFor(DEFAULT_LANGUAGE), key) ?? key;
  return typeof raw === 'string' ? interpolate(raw, params) : raw ?? key;
}
