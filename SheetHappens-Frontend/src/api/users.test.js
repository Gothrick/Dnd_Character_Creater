import { describe, expect, it, vi } from 'vitest';
import { apiFetch } from './client';
import { deleteUser, updateUser, updateUserPreferences } from './users';

vi.mock('./client', () => ({
  apiFetch: vi.fn().mockResolvedValue({}),
}));

describe('users api wrappers', () => {
  it('updateUser() patches /users/{id} with the profile payload', () => {
    const payload = { name: 'Rin', email: 'rin@example.com', home_table: null };

    updateUser(7, payload);

    expect(apiFetch).toHaveBeenCalledWith('/users/7', { method: 'PATCH', body: payload });
  });

  it('deleteUser() sends the current password to DELETE /users/{id}', () => {
    deleteUser(7, 'secret');

    expect(apiFetch).toHaveBeenCalledWith('/users/7', { method: 'DELETE', body: { current_password: 'secret' } });
  });

  it('updateUserPreferences() patches /users/{id}/preferences with the preferences payload', () => {
    updateUserPreferences(7, { theme: 'ink-crimson' });

    expect(apiFetch).toHaveBeenCalledWith('/users/7/preferences', { method: 'PATCH', body: { theme: 'ink-crimson' } });
  });
});
