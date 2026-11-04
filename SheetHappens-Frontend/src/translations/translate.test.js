import { describe, expect, it } from 'vitest';
import { translate } from './translate';

describe('translate', () => {
  it('resolves a dot-path key in the requested language', () => {
    expect(translate('en', 'nav.logOut')).toBe('Log out');
    expect(translate('fr', 'nav.logOut')).toBe('Déconnexion');
  });

  it('substitutes {{placeholder}} params from the value passed', () => {
    expect(translate('en', 'settings.profile.memberSince', { year: 2024 })).toBe('Player since 2024');
    expect(translate('fr', 'settings.profile.memberSince', { year: 2024 })).toBe('Joueur depuis 2024');
  });

  it('falls back to the default language (English) for an unknown language key', () => {
    expect(translate('de', 'nav.logOut')).toBe('Log out');
  });

  it('falls back to the key itself when it exists in no dictionary', () => {
    expect(translate('en', 'nav.doesNotExist')).toBe('nav.doesNotExist');
  });

  it('leaves an unmatched placeholder untouched', () => {
    expect(translate('en', 'settings.profile.memberSince', {})).toBe('Player since {{year}}');
  });
});
