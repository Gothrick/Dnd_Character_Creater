import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as authApi from '../api/auth';
import * as usersApi from '../api/users';
import { setStoredToken } from '../api/client';
import { AuthProvider, useAuth } from './AuthContext';
import { ThemeProvider, useTheme } from './ThemeContext';

vi.mock('../api/auth');
vi.mock('../api/users');

// A minimal consumer exercising the hook through real renders, the way
// SettingsPage's AppearanceCard actually uses it. Also exposes logout()
// (from useAuth) so the "reset to default on sign-out" behaviour can be
// exercised the same way a real session ends.
function Consumer() {
  const { theme, setTheme, isSaving, error } = useTheme();
  const { logout } = useAuth();

  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="saving">{String(isSaving)}</span>
      <span data-testid="error">{error ? 'error' : 'none'}</span>
      <button onClick={() => setTheme('parchment-day')}>pick parchment-day</button>
      <button onClick={() => setTheme('moonlit-grove')}>pick moonlit-grove</button>
      <button onClick={() => logout()}>logout</button>
    </div>
  );
}

function renderWithProviders() {
  return render(
    <AuthProvider>
      <ThemeProvider>
        <Consumer />
      </ThemeProvider>
    </AuthProvider>,
  );
}

// applyTheme() mutates document.documentElement.style directly (not through
// React state), so nothing forces a re-render when it happens — poll the
// live DOM instead of trusting a value captured at some past render.
async function expectCrimson(value) {
  await waitFor(() => expect(document.documentElement.style.getPropertyValue('--crimson')).toBe(value));
}

describe('ThemeProvider', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    document.documentElement.removeAttribute('style');
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('style');
  });

  it('applies the default (ink-crimson) palette for a guest', async () => {
    renderWithProviders();

    await waitFor(() => expect(screen.getByTestId('theme')).toHaveTextContent('ink-crimson'));
    await expectCrimson('#9c2b3a');
  });

  it("applies the signed-in user's saved palette on session restore", async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin', preferences: { theme: 'parchment-day' } } });

    renderWithProviders();

    await waitFor(() => expect(screen.getByTestId('theme')).toHaveTextContent('parchment-day'));
    await expectCrimson('#a8342a');
  });

  it('falls back to the default when the account has no saved preference yet', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin', preferences: null } });

    renderWithProviders();

    await waitFor(() => expect(screen.getByTestId('theme')).toHaveTextContent('ink-crimson'));
  });

  it('picking a palette applies it immediately and persists it to the backend', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin', preferences: null } });
    usersApi.updateUserPreferences.mockResolvedValue({ preferences: { theme: 'moonlit-grove', language: null } });
    const user = userEvent.setup();
    renderWithProviders();
    await waitFor(() => expect(screen.getByTestId('theme')).toHaveTextContent('ink-crimson'));

    await user.click(screen.getByText('pick moonlit-grove'));

    await waitFor(() => expect(screen.getByTestId('theme')).toHaveTextContent('moonlit-grove'));
    await expectCrimson('#6d3fd1');
    expect(usersApi.updateUserPreferences).toHaveBeenCalledWith(1, { theme: 'moonlit-grove' });
    expect(screen.getByTestId('saving')).toHaveTextContent('false');
  });

  it('reverts the pick and reports an error when saving fails', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin', preferences: null } });
    usersApi.updateUserPreferences.mockRejectedValue(new Error('network down'));
    const user = userEvent.setup();
    renderWithProviders();
    await waitFor(() => expect(screen.getByTestId('theme')).toHaveTextContent('ink-crimson'));

    await user.click(screen.getByText('pick parchment-day'));

    await waitFor(() => expect(screen.getByTestId('error')).toHaveTextContent('error'));
    expect(screen.getByTestId('theme')).toHaveTextContent('ink-crimson');
    await expectCrimson('#9c2b3a');
  });

  it('resets to the default (ink-crimson) palette when the user logs out', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin', preferences: { theme: 'arcane-night' } } });
    authApi.logout.mockResolvedValue(null);
    const user = userEvent.setup();
    renderWithProviders();
    await waitFor(() => expect(screen.getByTestId('theme')).toHaveTextContent('arcane-night'));

    await user.click(screen.getByText('logout'));

    await waitFor(() => expect(screen.getByTestId('theme')).toHaveTextContent('ink-crimson'));
    await expectCrimson('#9c2b3a');
  });

  it('useTheme() throws when used outside a <ThemeProvider>', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() =>
      render(
        <AuthProvider>
          <Consumer />
        </AuthProvider>,
      ),
    ).toThrow('useTheme must be used within a <ThemeProvider>');

    consoleError.mockRestore();
  });
});
