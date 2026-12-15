import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import TopBar from './TopBar';

vi.mock('../../context/AuthContext');

// AuthContext is mocked above (TopBar only needs useAuth() to return a
// fixed value per test), but LanguageContext is the real provider — it
// reads `user` through the same mocked useAuth(), so no extra setup is
// needed to exercise TopBar's translated strings (default: English).
function renderTopBar() {
  return render(
    <MemoryRouter initialEntries={['/settings']}>
      <LanguageProvider>
        <TopBar />
        <Routes>
          <Route path="/" element={<div>Landing page</div>} />
          <Route path="/settings" element={<div>Settings page</div>} />
        </Routes>
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('TopBar', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("links the logged-in user's avatar to the settings page", () => {
    useAuth.mockReturnValue({ isAuthenticated: true, user: { name: 'rin' }, logout: vi.fn() });
    renderTopBar();

    const avatar = screen.getByRole('link', { name: 'Settings' });
    expect(avatar).toHaveAttribute('href', '/settings');
    expect(avatar).toHaveTextContent('R');
  });

  it('logs out and returns to the landing page', async () => {
    const logout = vi.fn();
    useAuth.mockReturnValue({ isAuthenticated: true, user: { name: 'rin' }, logout });
    const user = userEvent.setup();
    renderTopBar();

    await user.click(screen.getByRole('button', { name: 'Log out' }));

    expect(logout).toHaveBeenCalled();
    expect(screen.getByText('Landing page')).toBeInTheDocument();
  });

  it('shows the log in and sign up links to guests instead of the avatar', () => {
    useAuth.mockReturnValue({ isAuthenticated: false, user: null, logout: vi.fn() });
    renderTopBar();

    expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
  });

  it('opens the page links from the menu button and closes them after navigating', async () => {
    useAuth.mockReturnValue({ isAuthenticated: false, user: null, logout: vi.fn() });
    const user = userEvent.setup();
    renderTopBar();

    const toggle = screen.getByRole('button', { name: 'Menu' });
    const nav = screen.getByRole('navigation');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(nav).not.toHaveClass('open');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(nav).toHaveClass('open');

    await user.click(screen.getByRole('link', { name: 'Home' }));
    expect(screen.getByText('Landing page')).toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
