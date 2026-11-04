import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import SignupPage from './SignupPage';

vi.mock('../context/AuthContext');

// AuthContext is mocked above, but LanguageContext is the real provider —
// it reads `user` through the same mocked useAuth(), and none of these
// mocks set `user.preferences`, so it safely falls back to the English
// default (see TopBar.test.jsx for the same pattern).
function renderSignupPage() {
  return render(
    <MemoryRouter initialEntries={['/signup']}>
      <LanguageProvider>
        <Routes>
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/dashboard" element={<div>Dashboard page</div>} />
        </Routes>
      </LanguageProvider>
    </MemoryRouter>,
  );
}

async function fillForm(user, { name = 'Rin', email = 'rin@example.com', password = 'hunter2', confirmation = 'hunter2' } = {}) {
  await user.type(screen.getByLabelText('Display name'), name);
  await user.type(screen.getByLabelText('Email'), email);
  await user.type(screen.getByLabelText('Password'), password);
  await user.type(screen.getByLabelText('Confirm password'), confirmation);
}

describe('SignupPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('submits the whole form to register() and redirects to /dashboard on success', async () => {
    const register = vi.fn().mockResolvedValue({ id: 1 });
    useAuth.mockReturnValue({ register });
    const user = userEvent.setup();
    renderSignupPage();

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(register).toHaveBeenCalledWith({
      name: 'Rin',
      email: 'rin@example.com',
      password: 'hunter2',
      password_confirmation: 'hunter2',
    });
    await waitFor(() => expect(screen.getByText('Dashboard page')).toBeInTheDocument());
  });

  it('shows per-field validation errors from the API without navigating', async () => {
    const register = vi.fn().mockRejectedValue(
      new ApiError('The given data was invalid.', 422, {
        email: ['The email has already been taken.'],
      }),
    );
    useAuth.mockReturnValue({ register });
    const user = userEvent.setup();
    renderSignupPage();

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(await screen.findByText('The email has already been taken.')).toBeInTheDocument();
    expect(screen.queryByText('Dashboard page')).not.toBeInTheDocument();
  });

  it('falls back to no field errors when the API error carries none', async () => {
    const register = vi.fn().mockRejectedValue(new ApiError('Registration is temporarily unavailable.', 429));
    useAuth.mockReturnValue({ register });
    const user = userEvent.setup();
    renderSignupPage();

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Registration is temporarily unavailable.');
    expect(document.querySelector('.field-error')).not.toBeInTheDocument();
  });

  it('shows a generic message when register() rejects with something other than an ApiError', async () => {
    const register = vi.fn().mockRejectedValue(new Error('boom'));
    useAuth.mockReturnValue({ register });
    const user = userEvent.setup();
    renderSignupPage();

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
  });

  it('disables the submit button while the request is in flight', async () => {
    let resolveRegister;
    const register = vi.fn(() => new Promise((resolve) => { resolveRegister = resolve; }));
    useAuth.mockReturnValue({ register });
    const user = userEvent.setup();
    renderSignupPage();

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(screen.getByRole('button', { name: 'Creating account…' })).toBeDisabled();

    resolveRegister({ id: 1 });
    await waitFor(() => expect(screen.getByText('Dashboard page')).toBeInTheDocument());
  });
});
