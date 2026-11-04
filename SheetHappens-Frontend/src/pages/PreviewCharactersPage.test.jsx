import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import PreviewCharactersPage from './PreviewCharactersPage';

// The page's own data (src/data/sampleCharacters.js) is generated locally
// and needs no API mocking. PreviewCharactersPage doesn't call useAuth()
// itself, but LanguageProvider does internally, so it still needs a real
// <AuthProvider> ancestor; with no stored token it settles to a logged-out
// guest immediately and LanguageProvider falls back to the English default.
function renderPage() {
  return render(
    <AuthProvider>
      <LanguageProvider>
        <MemoryRouter>
          <PreviewCharactersPage />
        </MemoryRouter>
      </LanguageProvider>
    </AuthProvider>,
  );
}

describe('PreviewCharactersPage', () => {
  it('renders the sample-characters heading and reroll control by default in English', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Sample characters' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reroll heroes' })).toBeInTheDocument();
  });

  it('renders three character cards, with the centered one offering to open its sheet', () => {
    renderPage();

    expect(screen.getAllByText(/^Level \d+$/)).toHaveLength(3);
    expect(screen.getByText('Open character sheet →')).toBeInTheDocument();
  });
});
