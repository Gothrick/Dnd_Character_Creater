import { describe, expect, it } from 'vitest';
import { LANGUAGES } from './languages';

// Recursively lists every dot-path leaf key in a dictionary (e.g.
// "settings.password.title"), so two dictionaries can be compared key for
// key regardless of nesting.
function leafKeys(value, prefix = '') {
  if (typeof value === 'string') {
    return [prefix];
  }
  return Object.entries(value).flatMap(([key, nested]) => leafKeys(nested, prefix ? `${prefix}.${key}` : key));
}

describe('translation dictionaries', () => {
  it('gives every registered language the exact same set of keys', () => {
    const [reference, ...rest] = LANGUAGES;
    const referenceKeys = leafKeys(reference.dictionary).sort();

    for (const language of rest) {
      expect(leafKeys(language.dictionary).sort(), `"${language.key}" dictionary keys`).toEqual(referenceKeys);
    }
  });

  it('gives every key a non-empty string in every language', () => {
    for (const language of LANGUAGES) {
      for (const key of leafKeys(language.dictionary)) {
        const value = key.split('.').reduce((current, segment) => current[segment], language.dictionary);
        expect(typeof value, `"${language.key}".${key}`).toBe('string');
        expect(value.trim(), `"${language.key}".${key}`).not.toBe('');
      }
    }
  });
});
