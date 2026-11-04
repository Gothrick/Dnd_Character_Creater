import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as authApi from '../api/auth';
import * as usersApi from '../api/users';
import { getStoredToken, setStoredToken } from '../api/client';
import { AuthProvider, useAuth } from './AuthContext';

vi.mock('../api/auth');
vi.mock('../api/users');

// A minimal consumer so the hook can be exercised through real renders
// (mirrors how ProtectedRoute/LoginPage actually use it) instead of
// reaching into React internals.
function Consumer() {
  const { user, isAuthenticated, isLoading, login, register, logout, updateProfile, updatePreferences, deleteAccount } = useAuth();

  return (
    <div>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="authenticated">{String(isAuthenticated)}</span>
      <span data-testid="user">{user ? user.name : 'none'}</span>
      <span data-testid="theme">{user?.preferences?.theme ?? 'none'}</span>
      <button onClick={() => login({ email: 'a@b.com', password: 'secret' })}>login</button>
      <button onClick={() => register({ name: 'Rin', email: 'a@b.com', password: 'secret', password_confirmation: 'secret' })}>
        register
      </button>
      <button onClick={() => logout()}>logout</button>
      <button onClick={() => updateProfile({ name: 'Renamed', email: 'a@b.com', home_table: null })}>update</button>
      <button onClick={() => updatePreferences({ theme: 'ink-crimson' })}>update-theme</button>
      <button onClick={() => deleteAccount('secret')}>delete</button>
    </div>
  );
}

function renderWithProvider() {
  return render(
    <AuthProvider>
      <Consumer />
    </AuthProvider>,
  );
}

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('starts unauthenticated with no stored token, and stops loading', async () => {
    renderWithProvider();

    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));
    expect(screen.getByTestId('authenticated')).toHaveTextContent('false');
    expect(authApi.fetchCurrentUser).not.toHaveBeenCalled();
  });

  it('restores the session from a stored token on mount', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin' } });

    renderWithProvider();

    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('true'));
    expect(screen.getByTestId('user')).toHaveTextContent('Rin');
  });

  it('drops an invalid stored token instead of staying "logged in"', async () => {
    setStoredToken('expired-token');
    authApi.fetchCurrentUser.mockRejectedValue(new Error('401'));

    renderWithProvider();

    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));
    expect(screen.getByTestId('authenticated')).toHaveTextContent('false');
    expect(getStoredToken()).toBeNull();
  });

  it('login() stores the token and updates the user', async () => {
    authApi.login.mockResolvedValue({ token: 'new-token', user: { id: 2, name: 'Thistle' } });
    const user = userEvent.setup();
    renderWithProvider();
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));

    await user.click(screen.getByText('login'));

    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('true'));
    expect(screen.getByTestId('user')).toHaveTextContent('Thistle');
    expect(getStoredToken()).toBe('new-token');
  });

  it('register() creates the account then logs in with the same credentials', async () => {
    authApi.register.mockResolvedValue({});
    authApi.login.mockResolvedValue({ token: 'new-token', user: { id: 3, name: 'Rin' } });
    const user = userEvent.setup();
    renderWithProvider();
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));

    await user.click(screen.getByText('register'));

    expect(authApi.register).toHaveBeenCalledWith({
      name: 'Rin',
      email: 'a@b.com',
      password: 'secret',
      password_confirmation: 'secret',
    });
    expect(authApi.login).toHaveBeenCalledWith({ email: 'a@b.com', password: 'secret' });
    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('true'));
  });

  it('logout() clears the token and user even if the API call fails', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Rin' } });
    authApi.logout.mockRejectedValue(new Error('token already invalid'));
    const user = userEvent.setup();
    renderWithProvider();
    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('true'));

    await act(async () => {
      await user.click(screen.getByText('logout'));
    });

    expect(screen.getByTestId('authenticated')).toHaveTextContent('false');
    expect(screen.getByTestId('user')).toHaveTextContent('none');
    expect(getStoredToken()).toBeNull();
  });

  it('updateProfile() saves the profile for the current user and replaces the user', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 4, name: 'Rin' } });
    usersApi.updateUser.mockResolvedValue({ user: { id: 4, name: 'Renamed' } });
    const user = userEvent.setup();
    renderWithProvider();
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('Rin'));

    await user.click(screen.getByText('update'));

    expect(usersApi.updateUser).toHaveBeenCalledWith(4, { name: 'Renamed', email: 'a@b.com', home_table: null });
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('Renamed'));
    expect(getStoredToken()).toBe('existing-token');
  });

  it('updatePreferences() saves the preferences for the current user and merges them into the user', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 4, name: 'Rin', preferences: null } });
    usersApi.updateUserPreferences.mockResolvedValue({ preferences: { theme: 'ink-crimson', language: null } });
    const user = userEvent.setup();
    renderWithProvider();
    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('Rin'));

    await user.click(screen.getByText('update-theme'));

    expect(usersApi.updateUserPreferences).toHaveBeenCalledWith(4, { theme: 'ink-crimson' });
    await waitFor(() => expect(screen.getByTestId('theme')).toHaveTextContent('ink-crimson'));
    // The rest of the user (name, id, …) survives the merge.
    expect(screen.getByTestId('user')).toHaveTextContent('Rin');
  });

  it('deleteAccount() deletes the current user and clears the local session', async () => {
    setStoredToken('existing-token');
    authApi.fetchCurrentUser.mockResolvedValue({ user: { id: 4, name: 'Rin' } });
    usersApi.deleteUser.mockResolvedValue(null);
    const user = userEvent.setup();
    renderWithProvider();
    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('true'));

    await user.click(screen.getByText('delete'));

    expect(usersApi.deleteUser).toHaveBeenCalledWith(4, 'secret');
    await waitFor(() => expect(screen.getByTestId('authenticated')).toHaveTextContent('false'));
    expect(getStoredToken()).toBeNull();
    expect(authApi.logout).not.toHaveBeenCalled();
  });

  it('useAuth() throws when used outside an AuthProvider', () => {
    // Swallow the expected React error-boundary console.error noise.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<Consumer />)).toThrow('useAuth must be used within an <AuthProvider>');

    consoleError.mockRestore();
  });
});
