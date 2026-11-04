import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import ManualScorePanel from './ManualScorePanel';

const ABILITIES = [
  { id: 1, name: 'Strength' },
  { id: 2, name: 'Dexterity' },
];

// ManualScorePanel now reads translated ability names via useLanguage(),
// which needs a <LanguageProvider> ancestor; LanguageProvider itself reads
// the current user through the real (unmocked) useAuth(), so it needs a
// real <AuthProvider> too — see PointBuyPanel.test.jsx for the same
// pattern. With no stored token, AuthProvider settles to a logged-out guest
// immediately, and LanguageProvider falls back to English.
function renderPanel(props) {
  return render(
    <AuthProvider>
      <LanguageProvider>
        <ManualScorePanel {...props} />
      </LanguageProvider>
    </AuthProvider>,
  );
}

describe('ManualScorePanel', () => {
  it('shows each ability at its current score and modifier', () => {
    renderPanel({ abilities: ABILITIES, scoresByAbilityId: { 1: 14, 2: 8 }, onChange: () => {} });

    expect(screen.getByLabelText('Strength')).toHaveValue(14);
    expect(screen.getByLabelText('Dexterity')).toHaveValue(8);
  });

  it('clamps an above-range value down to 18, keeping other abilities untouched', () => {
    const onChange = vi.fn();
    renderPanel({ abilities: ABILITIES, scoresByAbilityId: { 1: 10, 2: 10 }, onChange });

    fireEvent.change(screen.getByLabelText('Strength'), { target: { value: '25' } });

    expect(onChange).toHaveBeenCalledWith({ 1: 18, 2: 10 });
  });

  it('clamps a below-range value up to 3', () => {
    const onChange = vi.fn();
    renderPanel({ abilities: ABILITIES, scoresByAbilityId: { 1: 10, 2: 10 }, onChange });

    fireEvent.change(screen.getByLabelText('Dexterity'), { target: { value: '0' } });

    expect(onChange).toHaveBeenCalledWith({ 1: 10, 2: 3 });
  });
});
