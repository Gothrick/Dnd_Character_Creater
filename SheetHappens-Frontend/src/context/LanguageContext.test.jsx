import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as authApi from '../api/auth';
import * as usersApi from '../api/users';
import { setStoredToken } from '../api/client';
import { AuthProvider, useAuth } from './AuthContext';
import { LanguageProvider, useLanguage } from './LanguageContext';

vi.mock('../api/auth');
vi.mock('../api/users');

// A minimal consumer exercising the hook through real renders, the way
// SettingsPage's LanguageCard actually uses it. Also exposes logout() (from
// useAuth) so the "reset to default on sign-out" behaviour can be exercised
// the same way a real session ends, and t() so a translated string can be
// checked without going through a page component.
function Consumer() {
  const { language, setLanguage, isSaving, error, t } = useLanguage();
  const { logout } = useAuth();

  return (
    <div>
      <span data-testid="language">{language}</span>
      <span data-testid="saving">{String(isSaving)}</span>
      <span data-testid="error">{error ? 'error' : 'none'}</span>
      <span data-testid="translated">{t('nav.logOut')}</span>
      <button onClick={() => setLanguage('fr')}>pick fr</button>
      <button onClick={() => setLanguage('en')}>pick en</button>
      <button onClick={() => logout()}>logout</button>
    </div>
  );
}

function renderWithProviders() {
  return render(
    <AuthProvider>
      <LanguageProvider>
        <Consumer />
      </LanguageProvider>
    </AuthProvider>,
  );
}

describe('LanguageProvider', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    document.documentElement.removeAttribute('lang');
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('lang');
  });

  it('applies the English default for a guest', async () => {
    renderWithProviders();

    await waitFor(() => expect(screen.getByTestId('language')).toHaveTextContent('en'));
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByTestId('translated')).toHaveTextContent('Log out');
  });

  it("applies the signed-in user's saved language on session restore", async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin', preferences: { language: 'fr' } } });

    renderWithProviders();

    await waitFor(() => expect(screen.getByTestId('language')).toHaveTextContent('fr'));
    expect(document.documentElement.lang).toBe('fr');
    expect(screen.getByTestId('translated')).toHaveTextContent('Déconnexion');
  });

  it('falls back to the default when the account has no saved preference yet', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin', preferences: null } });

    renderWithProviders();

    await waitFor(() => expect(screen.getByTestId('language')).toHaveTextContent('en'));
  });

  it('picking a language applies it immediately and persists it to the backend', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin', preferences: null } });
    usersApi.updateUserPreferences.mockResolvedValue({ preferences: { theme: null, language: 'fr' } });
    const user = userEvent.setup();
    renderWithProviders();
    await waitFor(() => expect(screen.getByTestId('language')).toHaveTextContent('en'));

    await user.click(screen.getByText('pick fr'));

    await waitFor(() => expect(screen.getByTestId('language')).toHaveTextContent('fr'));
    expect(document.documentElement.lang).toBe('fr');
    expect(usersApi.updateUserPreferences).toHaveBeenCalledWith(1, { language: 'fr' });
    expect(screen.getByTestId('saving')).toHaveTextContent('false');
  });

  it('reverts the pick and reports an error when saving fails', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin', preferences: null } });
    usersApi.updateUserPreferences.mockRejectedValue(new Error('network down'));
    const user = userEvent.setup();
    renderWithProviders();
    await waitFor(() => expect(screen.getByTestId('language')).toHaveTextContent('en'));

    await user.click(screen.getByText('pick fr'));

    await waitFor(() => expect(screen.getByTestId('error')).toHaveTextContent('error'));
    expect(screen.getByTestId('language')).toHaveTextContent('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('resets to the English default when the user logs out', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin', preferences: { language: 'fr' } } });
    authApi.logout.mockResolvedValue(null);
    const user = userEvent.setup();
    renderWithProviders();
    await waitFor(() => expect(screen.getByTestId('language')).toHaveTextContent('fr'));

    await user.click(screen.getByText('logout'));

    await waitFor(() => expect(screen.getByTestId('language')).toHaveTextContent('en'));
    expect(document.documentElement.lang).toBe('en');
  });

  it('useLanguage() throws when used outside a <LanguageProvider>', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() =>
      render(
        <AuthProvider>
          <Consumer />
        </AuthProvider>,
      ),
    ).toThrow('useLanguage must be used within a <LanguageProvider>');

    consoleError.mockRestore();
  });
});
