import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import PreviewCharacterSheetPage from './PreviewCharacterSheetPage';

// No stored sample trio in localStorage, so the page falls back to
// generateSampleCharacter(0) — fully self-contained, no API mocking needed.
// LanguageProvider needs a real <AuthProvider> ancestor (see
// PreviewCharactersPage.test.jsx for why); with no stored token it settles
// to a logged-out guest immediately and falls back to the English default.
function renderPage() {
  return render(
    <AuthProvider>
      <LanguageProvider>
        <MemoryRouter initialEntries={['/preview-characters/missing-id']}>
          <Routes>
            <Route path="/preview-characters/:id" element={<PreviewCharacterSheetPage />} />
          </Routes>
        </MemoryRouter>
      </LanguageProvider>
    </AuthProvider>,
  );
}

describe('PreviewCharacterSheetPage', () => {
  it('renders the sample badge and section headings by default in English', () => {
    renderPage();

    expect(screen.getByText('Sample character')).toBeInTheDocument();
    expect(screen.getByText('Saving throws')).toBeInTheDocument();
    expect(screen.getByText('Skills')).toBeInTheDocument();
    expect(screen.getByText('Combat')).toBeInTheDocument();
    expect(screen.getByText('Class features')).toBeInTheDocument();
    expect(screen.getByText('Species traits')).toBeInTheDocument();
    expect(screen.getByText('Feats')).toBeInTheDocument();
    expect(screen.getByText('Equipment & proficiencies')).toBeInTheDocument();
  });

  it('links back to the samples carousel and to sign up', () => {
    renderPage();

    expect(screen.getByRole('link', { name: /Back to samples/ })).toHaveAttribute('href', '/preview-characters');
    expect(screen.getByRole('link', { name: 'Create your own hero' })).toHaveAttribute('href', '/signup');
  });
});
