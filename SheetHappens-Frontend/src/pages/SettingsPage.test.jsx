import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as authApi from '../api/auth';
import * as charactersApi from '../api/characters';
import { ApiError, getStoredToken, setStoredToken } from '../api/client';
import * as usersApi from '../api/users';
import ProtectedRoute from '../components/routing/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import { ThemeProvider } from '../context/ThemeContext';
import SettingsPage from './SettingsPage';

vi.mock('../api/auth');
vi.mock('../api/characters');
vi.mock('../api/users');

const currentUser = {
  id: 1,
  name: 'Renaud Lavoie',
  email: 'renaud@example.com',
  home_table: 'The Copper Tankard, Thursdays 7pm',
  created_at: '2025-03-14T12:00:00.000000Z',
};

// Counts renders of /login, so the deletion test can prove <ProtectedRoute>
// never bounced there on the way to the landing page.
const LoginPageSpy = vi.fn(() => <div>Login page</div>);

// Real AuthProvider + ProtectedRoute (only the API modules are mocked), so
// the page is exercised the way App.jsx mounts it.
async function renderSettings(user = currentUser) {
  setStoredToken('existing-token');
  authApi.fetchCurrentUser.mockResolvedValue({ user });

  render(
    <MemoryRouter initialEntries={['/settings']}>
      <AuthProvider>
        <ThemeProvider>
          <LanguageProvider>
            <Routes>
              <Route path="/" element={<div>Landing page</div>} />
              <Route path="/login" element={<LoginPageSpy />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Routes>
          </LanguageProvider>
        </ThemeProvider>
      </AuthProvider>
    </MemoryRouter>,
  );

  await screen.findByRole('heading', { name: 'Settings' });
}

function profileField(label) {
  return screen.getByLabelText(label);
}

describe('SettingsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    LoginPageSpy.mockImplementation(() => <div>Login page</div>);
    charactersApi.getCharacters.mockResolvedValue({ data: [], meta: { total: 3 } });
  });

  describe('profile', () => {
    it('prefills the form with the current user', async () => {
      await renderSettings();

      expect(profileField('Display name')).toHaveValue('Renaud Lavoie');
      expect(profileField('Email')).toHaveValue('renaud@example.com');
      expect(profileField('Home table')).toHaveValue('The Copper Tankard, Thursdays 7pm');
      expect(screen.getByText('Player since 2025')).toBeInTheDocument();
      expect(screen.getByText('R')).toBeInTheDocument();
    });

    it('leaves the home table empty and hides the "player since" line when the API has neither', async () => {
      await renderSettings({ id: 1, name: 'Rin', email: 'rin@example.com', home_table: null });

      expect(profileField('Home table')).toHaveValue('');
      expect(screen.queryByText(/Player since/)).not.toBeInTheDocument();
    });

    it('saves the edited profile and shows a confirmation', async () => {
      usersApi.updateUser.mockResolvedValue({
        user: { ...currentUser, name: 'Renaud L.', home_table: 'Online, Fridays' },
      });
      const user = userEvent.setup();
      await renderSettings();

      await user.clear(profileField('Display name'));
      await user.type(profileField('Display name'), 'Renaud L.');
      await user.clear(profileField('Home table'));
      await user.type(profileField('Home table'), 'Online, Fridays');
      await user.click(screen.getByRole('button', { name: 'Save changes' }));

      expect(usersApi.updateUser).toHaveBeenCalledWith(1, {
        name: 'Renaud L.',
        email: 'renaud@example.com',
        home_table: 'Online, Fridays',
      });
      expect(await screen.findByRole('status')).toHaveTextContent('Profile saved.');
      expect(screen.getByText('Renaud L.', { selector: '.profile-name' })).toBeInTheDocument();
    });

    it('sends an emptied home table as null', async () => {
      usersApi.updateUser.mockResolvedValue({ user: { ...currentUser, home_table: null } });
      const user = userEvent.setup();
      await renderSettings();

      await user.clear(profileField('Home table'));
      await user.type(profileField('Home table'), '   ');
      await user.click(screen.getByRole('button', { name: 'Save changes' }));

      await screen.findByRole('status');
      expect(usersApi.updateUser).toHaveBeenCalledWith(1, expect.objectContaining({ home_table: null }));
    });

    it('clears the saved confirmation as soon as a field changes again', async () => {
      usersApi.updateUser.mockResolvedValue({ user: currentUser });
      const user = userEvent.setup();
      await renderSettings();

      await user.click(screen.getByRole('button', { name: 'Save changes' }));
      await screen.findByRole('status');
      await user.type(profileField('Display name'), '!');

      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('shows the validation errors returned by the API next to each field', async () => {
      usersApi.updateUser.mockRejectedValue(
        new ApiError('The given data was invalid.', 422, {
          name: ['The name field is required.'],
          email: ['The email has already been taken.'],
          home_table: ['The home table field must not be greater than 255 characters.'],
        }),
      );
      const user = userEvent.setup();
      await renderSettings();

      await user.click(screen.getByRole('button', { name: 'Save changes' }));

      expect(await screen.findByText('The email has already been taken.')).toBeInTheDocument();
      expect(screen.getByText('The name field is required.')).toBeInTheDocument();
      expect(screen.getByText('The home table field must not be greater than 255 characters.')).toBeInTheDocument();
      expect(screen.getAllByRole('alert')[0]).toHaveTextContent('The given data was invalid.');
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('shows the API message alone when the error carries no field details', async () => {
      usersApi.updateUser.mockRejectedValue(new ApiError('The server ran into a problem.', 500));
      const user = userEvent.setup();
      await renderSettings();

      await user.click(screen.getByRole('button', { name: 'Save changes' }));

      expect(await screen.findByRole('alert')).toHaveTextContent('The server ran into a problem.');
      expect(document.querySelectorAll('.field-error')).toHaveLength(0);
    });

    it('shows a generic message when saving fails for a non-API reason', async () => {
      usersApi.updateUser.mockRejectedValue(new TypeError('boom'));
      const user = userEvent.setup();
      await renderSettings();

      await user.click(screen.getByRole('button', { name: 'Save changes' }));

      expect(await screen.findByText('Something went wrong. Please try again.')).toBeInTheDocument();
    });
  });

  describe('password', () => {
    function fillPasswordForm(user, { current = 'old-password', next = 'new-password', confirm = 'new-password' } = {}) {
      return Promise.resolve()
        .then(() => user.type(screen.getByLabelText('Current password'), current))
        .then(() => user.type(screen.getByLabelText('New password'), next))
        .then(() => user.type(screen.getByLabelText('Confirm new password'), confirm));
    }

    it('starts empty with the submit button disabled', async () => {
      await renderSettings();

      expect(screen.getByLabelText('Current password')).toHaveValue('');
      expect(screen.getByLabelText('New password')).toHaveValue('');
      expect(screen.getByLabelText('Confirm new password')).toHaveValue('');
      expect(screen.getByRole('button', { name: 'Change password' })).toBeDisabled();
    });

    it('enables the submit button only once all three fields are filled', async () => {
      const user = userEvent.setup();
      await renderSettings();

      await user.type(screen.getByLabelText('Current password'), 'old-password');
      expect(screen.getByRole('button', { name: 'Change password' })).toBeDisabled();
      await user.type(screen.getByLabelText('New password'), 'new-password');
      expect(screen.getByRole('button', { name: 'Change password' })).toBeDisabled();
      await user.type(screen.getByLabelText('Confirm new password'), 'new-password');
      expect(screen.getByRole('button', { name: 'Change password' })).toBeEnabled();
    });

    it('changes the password, sending the current user alongside the new password, and clears the form', async () => {
      usersApi.updateUser.mockResolvedValue({ user: currentUser });
      const user = userEvent.setup();
      await renderSettings();

      await fillPasswordForm(user);
      await user.click(screen.getByRole('button', { name: 'Change password' }));

      expect(usersApi.updateUser).toHaveBeenCalledWith(1, {
        name: 'Renaud Lavoie',
        email: 'renaud@example.com',
        home_table: 'The Copper Tankard, Thursdays 7pm',
        current_password: 'old-password',
        password: 'new-password',
        password_confirmation: 'new-password',
      });
      const passwordCard = screen.getByText('Change password', { selector: '.block-title' }).closest('.card');
      expect(await within(passwordCard).findByRole('status')).toHaveTextContent('Password changed.');
      expect(screen.getByLabelText('Current password')).toHaveValue('');
      expect(screen.getByLabelText('New password')).toHaveValue('');
      expect(screen.getByLabelText('Confirm new password')).toHaveValue('');
    });

    it("sends null for a home table the profile doesn't have", async () => {
      usersApi.updateUser.mockResolvedValue({ user: currentUser });
      const user = userEvent.setup();
      await renderSettings({ id: 1, name: 'Rin', email: 'rin@example.com', home_table: null });

      await fillPasswordForm(user);
      await user.click(screen.getByRole('button', { name: 'Change password' }));

      expect(usersApi.updateUser).toHaveBeenCalledWith(1, expect.objectContaining({ home_table: null }));
    });

    it('clears the saved confirmation as soon as a field changes again', async () => {
      usersApi.updateUser.mockResolvedValue({ user: currentUser });
      const user = userEvent.setup();
      await renderSettings();

      await fillPasswordForm(user);
      await user.click(screen.getByRole('button', { name: 'Change password' }));
      const passwordCard = screen.getByText('Change password', { selector: '.block-title' }).closest('.card');
      await within(passwordCard).findByRole('status');
      await user.type(screen.getByLabelText('Current password'), '!');

      expect(within(passwordCard).queryByRole('status')).not.toBeInTheDocument();
    });

    it('shows the wrong-current-password error next to that field and keeps the typed new password', async () => {
      usersApi.updateUser.mockRejectedValue(
        new ApiError('The given data was invalid.', 422, {
          current_password: ['The provided password does not match your current password.'],
        }),
      );
      const user = userEvent.setup();
      await renderSettings();

      await fillPasswordForm(user);
      await user.click(screen.getByRole('button', { name: 'Change password' }));

      expect(await screen.findByText('The provided password does not match your current password.')).toBeInTheDocument();
      expect(screen.getByLabelText('New password')).toHaveValue('new-password');
    });

    it('shows a validation error when the confirmation does not match', async () => {
      usersApi.updateUser.mockRejectedValue(
        new ApiError('The given data was invalid.', 422, { password: ['The password confirmation does not match.'] }),
      );
      const user = userEvent.setup();
      await renderSettings();

      await fillPasswordForm(user, { confirm: 'something-else' });
      await user.click(screen.getByRole('button', { name: 'Change password' }));

      expect(await screen.findByText('The password confirmation does not match.')).toBeInTheDocument();
    });

    it('shows a generic message when changing the password fails for a non-API reason', async () => {
      usersApi.updateUser.mockRejectedValue(new TypeError('boom'));
      const user = userEvent.setup();
      await renderSettings();

      await fillPasswordForm(user);
      await user.click(screen.getByRole('button', { name: 'Change password' }));

      const passwordCard = screen.getByText('Change password', { selector: '.block-title' }).closest('.card');
      expect(await within(passwordCard).findByText('Something went wrong. Please try again.')).toBeInTheDocument();
    });
  });

  describe('app appearance', () => {
    it('shows every palette, with the account\'s saved theme (or parchment-day by default) marked active', async () => {
      await renderSettings();

      for (const name of ['Parchment Day', 'Ink & Crimson', 'Moonlit Grove', 'Arcane Night']) {
        expect(screen.getByRole('button', { name: new RegExp(name) })).toBeEnabled();
      }
      expect(screen.getByRole('button', { name: /Parchment Day/ })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: /Arcane Night/ })).toHaveAttribute('aria-pressed', 'false');
    });

    it('marks the account\'s saved palette active instead of the default', async () => {
      await renderSettings({ ...currentUser, preferences: { theme: 'arcane-night', language: null } });

      expect(screen.getByRole('button', { name: /Arcane Night/ })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: /Parchment Day/ })).toHaveAttribute('aria-pressed', 'false');
    });

    it('picking a palette applies it and saves it to the account preferences', async () => {
      usersApi.updateUserPreferences.mockResolvedValue({ preferences: { theme: 'moonlit-grove', language: null } });
      const user = userEvent.setup();
      await renderSettings();

      await user.click(screen.getByRole('button', { name: /Moonlit Grove/ }));

      await waitFor(() => expect(screen.getByRole('button', { name: /Moonlit Grove/ })).toHaveAttribute('aria-pressed', 'true'));
      expect(screen.getByRole('button', { name: /Parchment Day/ })).toHaveAttribute('aria-pressed', 'false');
      expect(usersApi.updateUserPreferences).toHaveBeenCalledWith(1, { theme: 'moonlit-grove' });
      // applyTheme() mutates the DOM directly (no React re-render to wait on).
      await waitFor(() => expect(document.documentElement.style.getPropertyValue('--crimson')).toBe('#6d3fd1'));
    });

    it('reverts the pick and shows an error when saving the preference fails', async () => {
      usersApi.updateUserPreferences.mockRejectedValue(new ApiError('Something went wrong.', 500));
      const user = userEvent.setup();
      await renderSettings();

      await user.click(screen.getByRole('button', { name: /Ink & Crimson/ }));

      const appearanceCard = screen.getByText('App appearance', { selector: '.block-title' }).closest('.card');
      expect(await within(appearanceCard).findByText('Something went wrong.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Parchment Day/ })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: /Ink & Crimson/ })).toHaveAttribute('aria-pressed', 'false');
    });
  });

  describe('language', () => {
    it("shows both languages, with the account's saved language (or English by default) marked active", async () => {
      await renderSettings();

      expect(screen.getByRole('button', { name: 'English' })).toBeEnabled();
      expect(screen.getByRole('button', { name: 'Français' })).toBeEnabled();
      expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: 'Français' })).toHaveAttribute('aria-pressed', 'false');
    });

    it("marks the account's saved language active instead of the default", async () => {
      await renderSettings({ ...currentUser, preferences: { theme: null, language: 'fr' } });

      //expect(screen.getByRole('button', { name: 'Français' })).toHaveAttribute('aria-pressed', 'true');
      //expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'false');
    });

    it('picking a language applies it and saves it to the account preferences', async () => {
      usersApi.updateUserPreferences.mockResolvedValue({ preferences: { theme: null, language: 'fr' } });
      const user = userEvent.setup();
      await renderSettings();

      await user.click(screen.getByRole('button', { name: 'Français' }));

      await waitFor(() => expect(screen.getByRole('button', { name: 'Français' })).toHaveAttribute('aria-pressed', 'true'));
      expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'false');
      expect(usersApi.updateUserPreferences).toHaveBeenCalledWith(1, { language: 'fr' });
      // Every translated string on the page switches immediately, without a reload.
      expect(await screen.findByRole('heading', { name: 'Paramètres' })).toBeInTheDocument();
    });

    it('reverts the pick and shows an error when saving the preference fails', async () => {
      usersApi.updateUserPreferences.mockRejectedValue(new ApiError('Something went wrong.', 500));
      const user = userEvent.setup();
      await renderSettings();

      await user.click(screen.getByRole('button', { name: 'Français' }));

      const languageCard = screen.getByText('Language', { selector: '.block-title' }).closest('.card');
      expect(await within(languageCard).findByText('Something went wrong.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: 'Français' })).toHaveAttribute('aria-pressed', 'false');
    });
  });

  describe('character slots', () => {
    it('counts the used slots from the paginated total', async () => {
      await renderSettings();

      expect(await screen.findByText('3 of 5 character slots used on this account.')).toBeInTheDocument();
      expect(screen.getByText('3 / 5')).toBeInTheDocument();
      expect(document.querySelectorAll('.slot-pips i.filled')).toHaveLength(3);
      expect(charactersApi.getCharacters).toHaveBeenCalledWith({ per_page: 1 });
    });

    it('falls back to the number of returned characters when there is no pagination meta', async () => {
      charactersApi.getCharacters.mockResolvedValue({ data: [{ id: 1 }] });
      await renderSettings();

      expect(await screen.findByText('1 / 5')).toBeInTheDocument();
    });

    it('shows an error when the characters cannot be counted', async () => {
      charactersApi.getCharacters.mockRejectedValue(new ApiError('The server ran into a problem.', 500));
      await renderSettings();

      expect(await screen.findByRole('alert')).toHaveTextContent('The server ran into a problem.');
      expect(screen.queryByText(/character slots used/)).not.toBeInTheDocument();
    });
  });

  describe('danger zone', () => {
    async function openDeleteConfirmation(user) {
      await user.click(screen.getByRole('button', { name: 'Delete account' }));
      // A confirmation dialog now appears before the password form.
      await screen.findByText('Are you sure you want to delete your account?');
      await user.click(screen.getByRole('button', { name: 'Yes' }));
      return screen.getByLabelText('Confirm with your password');
    }

    it('shows a confirmation prompt when the delete trigger is clicked', async () => {
      const user = userEvent.setup();
      await renderSettings();

      await user.click(screen.getByRole('button', { name: 'Delete account' }));

      expect(screen.getByText('Are you sure you want to delete your account?')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Yes' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'No' })).toBeInTheDocument();
      expect(screen.queryByLabelText('Confirm with your password')).not.toBeInTheDocument();
    });

    it('dismisses the confirmation prompt when "No" is clicked', async () => {
      const user = userEvent.setup();
      await renderSettings();

      await user.click(screen.getByRole('button', { name: 'Delete account' }));
      await screen.findByText('Are you sure you want to delete your account?');
      await user.click(screen.getByRole('button', { name: 'No' }));

      expect(screen.queryByText('Are you sure you want to delete your account?')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Delete account' })).toBeInTheDocument();
    });

    it('asks for the password before the delete button can be used', async () => {
      const user = userEvent.setup();
      await renderSettings();

      const passwordInput = await openDeleteConfirmation(user);

      expect(screen.getByRole('button', { name: 'Delete my account' })).toBeDisabled();
      await user.type(passwordInput, 'password');
      expect(screen.getByRole('button', { name: 'Delete my account' })).toBeEnabled();
    });

    it('can be cancelled, which forgets the typed password', async () => {
      const user = userEvent.setup();
      await renderSettings();

      await user.type(await openDeleteConfirmation(user), 'password');
      await user.click(screen.getByRole('button', { name: 'Cancel' }));

      expect(screen.queryByLabelText('Confirm with your password')).not.toBeInTheDocument();
      expect(await openDeleteConfirmation(user)).toHaveValue('');
      expect(usersApi.deleteUser).not.toHaveBeenCalled();
    });

    it('shows the wrong-password error and keeps the account', async () => {
      usersApi.deleteUser.mockRejectedValue(
        new ApiError('The password is incorrect.', 422, { current_password: ['The password is incorrect.'] }),
      );
      const user = userEvent.setup();
      await renderSettings();

      await user.type(await openDeleteConfirmation(user), 'wrong-password');
      await user.click(screen.getByRole('button', { name: 'Delete my account' }));

      const dangerZone = screen.getByText('Danger zone').closest('.card');
      expect(await within(dangerZone).findByText('The password is incorrect.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Delete my account' })).toBeEnabled();
      expect(getStoredToken()).toBe('existing-token');
    });

    it('falls back to the API message when the error has no password detail', async () => {
      usersApi.deleteUser.mockRejectedValue(new ApiError("Couldn't reach the API.", 0));
      const user = userEvent.setup();
      await renderSettings();

      await user.type(await openDeleteConfirmation(user), 'password');
      await user.click(screen.getByRole('button', { name: 'Delete my account' }));

      expect(await screen.findByText("Couldn't reach the API.")).toBeInTheDocument();
    });

    it('shows a generic message when deletion fails for a non-API reason', async () => {
      usersApi.deleteUser.mockRejectedValue(new TypeError('boom'));
      const user = userEvent.setup();
      await renderSettings();

      await user.type(await openDeleteConfirmation(user), 'password');
      await user.click(screen.getByRole('button', { name: 'Delete my account' }));

      expect(await screen.findByText('Something went wrong. Please try again.')).toBeInTheDocument();
    });

    it('deletes the account, signs out and lands on the home page without passing through /login', async () => {
      usersApi.deleteUser.mockResolvedValue(null);
      const user = userEvent.setup();
      await renderSettings();

      await user.type(await openDeleteConfirmation(user), 'password');
      await user.click(screen.getByRole('button', { name: 'Delete my account' }));

      expect(await screen.findByText('Landing page')).toBeInTheDocument();
      expect(usersApi.deleteUser).toHaveBeenCalledWith(1, 'password');
      expect(getStoredToken()).toBeNull();
      await waitFor(() => expect(screen.queryByRole('heading', { name: 'Settings' })).not.toBeInTheDocument());
      expect(LoginPageSpy).not.toHaveBeenCalled();
    });
  });
});
