import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import RulesPage from './RulesPage';

vi.mock('../context/AuthContext');

function renderRulesPage() {
  return render(
    <MemoryRouter>
      <LanguageProvider>
        <RulesPage />
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('RulesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useAuth.mockReturnValue({ user: null, updatePreferences: vi.fn() });
  });

  it('explains the core game loop and d20 resolution', () => {
    renderRulesPage();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The rules behind the adventure.');
    expect(screen.getByRole('heading', { name: 'How the game works' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'When do you roll a d20?' })).toBeInTheDocument();
    expect(screen.getByText('Roll the d20')).toBeInTheDocument();
  });

  it('links to character creation and the official free rules', () => {
    renderRulesPage();

    expect(screen.getByRole('link', { name: 'Create a character' })).toHaveAttribute('href', '/create');
    expect(screen.getByRole('link', { name: /Read the free rules/ })).toHaveAttribute(
      'href',
      'https://www.dndbeyond.com/sources/dnd/free-rules',
    );
  });
});
