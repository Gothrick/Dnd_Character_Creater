import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import LoginPage from './LoginPage';

vi.mock('../context/AuthContext');

// AuthContext is mocked above, but LanguageContext is the real provider —
// it reads `user` through the same mocked useAuth(), and none of these
// mocks set `user.preferences`, so it safely falls back to the English
// default (see TopBar.test.jsx for the same pattern).
function renderLoginPage({ initialEntries = ['/login'] } = {}) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <LanguageProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<div>Dashboard page</div>} />
          <Route path="/characters/5" element={<div>Character 5 page</div>} />
        </Routes>
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('submits the entered credentials and redirects to /dashboard by default', async () => {
    const login = vi.fn().mockResolvedValue({ id: 1 });
    useAuth.mockReturnValue({ login });
    const user = userEvent.setup();
    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'rin@example.com');
    await user.type(screen.getByLabelText('Password'), 'hunter2');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(login).toHaveBeenCalledWith({ email: 'rin@example.com', password: 'hunter2' });
    await waitFor(() => expect(screen.getByText('Dashboard page')).toBeInTheDocument());
  });

  it('redirects back to the page the user was trying to reach', async () => {
    const login = vi.fn().mockResolvedValue({ id: 1 });
    useAuth.mockReturnValue({ login });
    const user = userEvent.setup();
    render(
      <MemoryRouter
        initialEntries={[{ pathname: '/login', state: { from: { pathname: '/characters/5' } } }]}
      >
        <LanguageProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/characters/5" element={<div>Character 5 page</div>} />
          </Routes>
        </LanguageProvider>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Email'), 'rin@example.com');
    await user.type(screen.getByLabelText('Password'), 'hunter2');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() => expect(screen.getByText('Character 5 page')).toBeInTheDocument());
  });

  it('shows the API error message and field errors on a failed login, without navigating', async () => {
    const login = vi.fn().mockRejectedValue(
      new ApiError('The email field must be a valid email address.', 422, {
        email: ['The email field must be a valid email address.'],
      }),
    );
    useAuth.mockReturnValue({ login });
    const user = userEvent.setup();
    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'not-an-email');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('The email field must be a valid email address.');
    expect(screen.getByText('The email field must be a valid email address.', { selector: '.field-error' })).toBeInTheDocument();
    expect(screen.queryByText('Dashboard page')).not.toBeInTheDocument();
  });

  it('falls back to no field errors when the API error carries none (e.g. the generic 401)', async () => {
    const login = vi.fn().mockRejectedValue(
      new ApiError('These credentials do not match our records.', 401),
    );
    useAuth.mockReturnValue({ login });
    const user = userEvent.setup();
    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'rin@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('These credentials do not match our records.');
    expect(document.querySelector('.field-error')).not.toBeInTheDocument();
  });

  it('shows a generic message when login() rejects with something other than an ApiError', async () => {
    const login = vi.fn().mockRejectedValue(new Error('boom'));
    useAuth.mockReturnValue({ login });
    const user = userEvent.setup();
    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'rin@example.com');
    await user.type(screen.getByLabelText('Password'), 'hunter2');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
  });

  it('disables the submit button while the request is in flight', async () => {
    let resolveLogin;
    const login = vi.fn(() => new Promise((resolve) => { resolveLogin = resolve; }));
    useAuth.mockReturnValue({ login });
    const user = userEvent.setup();
    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'rin@example.com');
    await user.type(screen.getByLabelText('Password'), 'hunter2');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(screen.getByRole('button', { name: 'Logging in…' })).toBeDisabled();

    resolveLogin({ id: 1 });
    await waitFor(() => expect(screen.getByText('Dashboard page')).toBeInTheDocument());
  });
});
