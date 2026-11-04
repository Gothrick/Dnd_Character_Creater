import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as charactersApi from '../api/characters';
import { ApiError } from '../api/client';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import EditCharacterPage from './EditCharacterPage';

vi.mock('../api/characters');

// Only the fields EditCharacterPage reads from CharacterResource.
const CHARACTER = {
  id: 7,
  name: 'Rook Ironhide',
  level: 2,
  alignment: 'Lawful Good',
  appearance: 'Scarred and grey-bearded.',
  personality_traits: 'I never back down.',
  ideals: null,
  bonds: null,
  flaws: 'Stubborn.',
  race: { id: 1, name: 'Dwarf' },
  class: { id: 2, name: 'Fighter' },
  hit_points: { current: 12, max: 20 },
};

function renderEditPage(id = '7') {
  return render(
    <MemoryRouter initialEntries={[`/characters/${id}/edit`]}>
      <AuthProvider>
        <LanguageProvider>
          <Routes>
            <Route path="/characters/:id/edit" element={<EditCharacterPage />} />
            <Route path="/characters/:id" element={<div>Character sheet page</div>} />
            <Route path="/dashboard" element={<div>Dashboard page</div>} />
          </Routes>
        </LanguageProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('EditCharacterPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('shows a loading state, then every editable field filled from the character', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderEditPage();

    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Edit Rook Ironhide' })).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveValue('Rook Ironhide');
    expect(screen.getByLabelText('Alignment')).toHaveValue('Lawful Good');
    expect(screen.getByLabelText('Appearance')).toHaveValue('Scarred and grey-bearded.');
    expect(screen.getByLabelText('Personality traits')).toHaveValue('I never back down.');
    expect(screen.getByLabelText('Ideals')).toHaveValue('');
    expect(screen.getByLabelText('Flaws')).toHaveValue('Stubborn.');
    expect(screen.getByLabelText('Current hit points')).toHaveValue(12);
    expect(screen.getByText('Maximum: 20')).toBeInTheDocument();
  });

  it('explains that race and class stay locked', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    renderEditPage();

    expect(await screen.findByText(/Race \(Dwarf\) and class \(Fighter\) can't be changed/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Race|Class/)).not.toBeInTheDocument();
  });

  it('saves every field in one update, clearing emptied fields to null, and returns to the sheet', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    charactersApi.updateCharacter.mockResolvedValue({ data: CHARACTER });
    const user = userEvent.setup();
    renderEditPage();

    const name = await screen.findByLabelText('Name');
    await user.clear(name);
    await user.type(name, '  Rook the Bold ');
    await user.selectOptions(screen.getByLabelText('Alignment'), 'Chaotic Good');
    await user.clear(screen.getByLabelText('Appearance'));
    await user.type(screen.getByLabelText('Ideals'), 'Freedom.');
    await user.clear(screen.getByLabelText('Current hit points'));
    await user.type(screen.getByLabelText('Current hit points'), '5');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() =>
      expect(charactersApi.updateCharacter).toHaveBeenCalledWith(7, {
        name: 'Rook the Bold',
        alignment: 'Chaotic Good',
        appearance: null,
        personality_traits: 'I never back down.',
        ideals: 'Freedom.',
        bonds: null,
        flaws: 'Stubborn.',
        current_hp: 5,
      }),
    );
    expect(await screen.findByText('Character sheet page')).toBeInTheDocument();
  });

  it('requires a name before saving', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    const user = userEvent.setup();
    renderEditPage();

    await user.clear(await screen.findByLabelText('Name'));

    expect(screen.getByText('Your character needs a name.')).toHaveClass('field-error');
    expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
  });

  it('accepts the 0 and maximum hit point boundaries', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    const user = userEvent.setup();
    renderEditPage();

    const input = await screen.findByLabelText('Current hit points');
    for (const value of ['0', '20']) {
      await user.clear(input);
      await user.type(input, value);
      expect(screen.queryByText(/must be a whole number/)).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled();
    }
  });

  it('flags hit points above the maximum, empty or not a whole number in red and blocks saving', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    const user = userEvent.setup();
    renderEditPage();

    const input = await screen.findByLabelText('Current hit points');
    for (const value of ['21', '', '2.5']) {
      await user.clear(input);
      if (value) await user.type(input, value);
      expect(screen.getByText('Current hit points must be a whole number from 0 to 20.')).toHaveClass('field-error');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
    }

    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(charactersApi.updateCharacter).not.toHaveBeenCalled();
  });

  it("shows the API's message and per-field errors, and stays on the page when saving fails", async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    charactersApi.updateCharacter.mockRejectedValue(
      new ApiError('The given data was invalid.', 422, {
        current_hp: ['Current hit points cannot exceed the maximum of 20.'],
        name: ['The name field must not be greater than 255 characters.'],
      }),
    );
    const user = userEvent.setup();
    renderEditPage();

    await screen.findByLabelText('Name');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('The given data was invalid.');
    expect(screen.getByText('Current hit points cannot exceed the maximum of 20.')).toHaveClass('field-error');
    expect(screen.getByText('The name field must not be greater than 255 characters.')).toHaveClass('field-error');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled();
    expect(screen.queryByText('Character sheet page')).not.toBeInTheDocument();
  });

  it('shows a generic message when saving fails without an API error', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    charactersApi.updateCharacter.mockRejectedValue(new TypeError('Failed to fetch'));
    const user = userEvent.setup();
    renderEditPage();

    await screen.findByLabelText('Name');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't save this character.");
  });

  it('deletes the character only after confirming, then returns to the dashboard', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    charactersApi.deleteCharacter.mockResolvedValue(null);
    const user = userEvent.setup();
    renderEditPage();

    await user.click(await screen.findByRole('button', { name: 'Delete this character' }));
    expect(charactersApi.deleteCharacter).not.toHaveBeenCalled();
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Delete Rook Ironhide permanently? This cannot be undone.');

    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));

    expect(charactersApi.deleteCharacter).toHaveBeenCalledWith(7);
    expect(await screen.findByText('Dashboard page')).toBeInTheDocument();
  });

  it('cancelling the confirmation deletes nothing', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    const user = userEvent.setup();
    renderEditPage();

    await user.click(await screen.findByRole('button', { name: 'Delete this character' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete this character' })).toBeInTheDocument();
    expect(charactersApi.deleteCharacter).not.toHaveBeenCalled();
  });

  it('shows the error and stays on the page when deleting fails', async () => {
    charactersApi.getCharacter.mockResolvedValue({ data: CHARACTER });
    charactersApi.deleteCharacter.mockRejectedValueOnce(new ApiError('Server error', 500)).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const user = userEvent.setup();
    renderEditPage();

    await user.click(await screen.findByRole('button', { name: 'Delete this character' }));
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Server error');

    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));
    expect(await screen.findByText("Couldn't delete this character.")).toBeInTheDocument();
    expect(screen.queryByText('Dashboard page')).not.toBeInTheDocument();
  });

  it("shows a not-found message for another user's character (404)", async () => {
    charactersApi.getCharacter.mockRejectedValue(new ApiError('Not Found', 404));
    renderEditPage('999');

    expect(await screen.findByRole('alert')).toHaveTextContent("This character doesn't exist, or isn't yours.");
    expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();
  });

  it('shows the API message, or a generic one, when loading fails for another reason', async () => {
    charactersApi.getCharacter.mockRejectedValue(new ApiError('Server exploded', 500));
    const { unmount } = renderEditPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('Server exploded');
    unmount();

    charactersApi.getCharacter.mockRejectedValue(new TypeError('Failed to fetch'));
    renderEditPage();
    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load this character.");
  });
});
