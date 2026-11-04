import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as charactersApi from '../api/characters';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import DashboardPage from './DashboardPage';

vi.mock('../api/characters');
vi.mock('../context/AuthContext');

function character(overrides = {}) {
  return {
    id: 1,
    name: 'Rook',
    level: 1,
    armor_class: { value: 14, label: 'Unarmored' },
    race: { id: 1, name: 'Human' },
    class: { id: 1, name: 'Fighter' },
    ...overrides,
  };
}

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <LanguageProvider>
        <Routes>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/create" element={<div>Create page</div>} />
          <Route path="/characters/:id" element={<div>Sheet page</div>} />
        </Routes>
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useAuth.mockReturnValue({ user: { name: 'Rin' } });
  });

  it('shows the empty state and an enabled "New character" link with no characters', async () => {
    charactersApi.getCharacters.mockResolvedValue({ data: [] });
    renderDashboard();

    expect(await screen.findByText('0 of 5 slots used')).toBeInTheDocument();
    expect(screen.getByText('No characters yet — create your first hero to see it here.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'New character' })).toHaveAttribute('href', '/create');
  });

  it('lists each character with its level and AC, and links to its sheet', async () => {
    charactersApi.getCharacters.mockResolvedValue({
      data: [character({ id: 5, name: 'Kaelith', armor_class: { value: 17, label: 'Unarmored' } })],
    });
    renderDashboard();

    const card = await screen.findByRole('link', { name: /Kaelith/ });
    expect(card).toHaveAttribute('href', '/characters/5');
    expect(screen.getByText('Human Fighter')).toBeInTheDocument();
    expect(screen.getByText('AC 17')).toBeInTheDocument();
  });

  it('disables "New character" once all 5 slots are used', async () => {
    charactersApi.getCharacters.mockResolvedValue({
      data: Array.from({ length: 5 }, (_, index) => character({ id: index + 1, name: `Hero ${index}` })),
    });
    renderDashboard();

    await screen.findByText('5 of 5 slots used');
    expect(screen.getByRole('button', { name: 'New character' })).toBeDisabled();
    expect(screen.queryByRole('link', { name: 'New character' })).not.toBeInTheDocument();
    expect(screen.queryByText('Create another hero')).not.toBeInTheDocument();
  });

  it('shows an error message when the character list fails to load', async () => {
    charactersApi.getCharacters.mockRejectedValue(new ApiError('The server ran into a problem.', 500));
    renderDashboard();

    expect(await screen.findByRole('alert')).toHaveTextContent('The server ran into a problem.');
  });

  it("falls back to a generic greeting when the user's name isn't available yet", async () => {
    useAuth.mockReturnValue({ user: null });
    charactersApi.getCharacters.mockResolvedValue({ data: [] });
    renderDashboard();

    await waitFor(() => expect(screen.getByText(/Welcome back\./)).toBeInTheDocument());
  });
});
