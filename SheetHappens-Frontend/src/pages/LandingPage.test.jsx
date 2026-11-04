import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import LandingPage from './LandingPage';

vi.mock('../context/AuthContext');

// LandingPage itself never calls useAuth(), but the real LanguageProvider it's
// wrapped in does (to read user.preferences.language) — mocked here to a
// logged-out guest so it falls back to the English default, the same pattern
// TopBar.test.jsx uses.
function renderLandingPage() {
  return render(
    <MemoryRouter>
      <LanguageProvider>
        <LandingPage />
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('LandingPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useAuth.mockReturnValue({ user: null, updatePreferences: vi.fn() });
  });

  it('renders the hero heading and both calls-to-action', () => {
    renderLandingPage();

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.textContent).toContain('Build a hero, not');
    expect(heading.textContent).toContain('a headache.');
    expect(heading.textContent).toContain('Sheet Happens.');

    expect(screen.getByRole('link', { name: 'Begin your legend' })).toHaveAttribute('href', '/dashboard');
    expect(screen.getByRole('link', { name: 'View sample characters' })).toHaveAttribute('href', '/preview-characters');
  });

  it('renders the features section heading', () => {
    renderLandingPage();

    expect(screen.getByRole('heading', { name: 'Every rule, applied the moment you choose.' })).toBeInTheDocument();
  });
});
