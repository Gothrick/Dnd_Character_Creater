import { describe, expect, it, vi } from 'vitest';
import { apiFetch } from './client';
import { fetchCurrentUser, login, logout, register } from './auth';

vi.mock('./client', () => ({
  apiFetch: vi.fn().mockResolvedValue({}),
}));

describe('auth api wrappers', () => {
  it('register() posts to /auth/register without attaching auth', () => {
    const payload = { name: 'Rin', email: 'rin@example.com', password: 'secret', password_confirmation: 'secret' };

    register(payload);

    expect(apiFetch).toHaveBeenCalledWith('/auth/register', { method: 'POST', body: payload, auth: false });
  });

  it('login() posts to /auth/login without attaching auth', () => {
    const payload = { email: 'rin@example.com', password: 'secret' };

    login(payload);

    expect(apiFetch).toHaveBeenCalledWith('/auth/login', { method: 'POST', body: payload, auth: false });
  });

  it('fetchCurrentUser() performs an authenticated GET on /auth/me', () => {
    fetchCurrentUser();

    expect(apiFetch).toHaveBeenCalledWith('/auth/me');
  });

  it('logout() posts to /auth/logout', () => {
    logout();

    expect(apiFetch).toHaveBeenCalledWith('/auth/logout', { method: 'POST' });
  });
});
