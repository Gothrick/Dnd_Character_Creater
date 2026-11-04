import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import WeaponSelector from './WeaponSelector';

const WEAPONS = [
  { id: 1, name: 'Dagger', category: 'simple_melee', damage_dice: '1d4', damage_type: 'piercing' },
  { id: 2, name: 'Longsword', category: 'martial_melee', damage_dice: '1d8', damage_type: 'slashing' },
];

// WeaponSelector now reads translated copy via useLanguage(), which needs a
// <LanguageProvider> ancestor; LanguageProvider itself reads the current
// user through the real (unmocked) useAuth(), so it needs a real
// <AuthProvider> too — see PointBuyPanel.test.jsx for the same pattern.
// With no stored token, AuthProvider settles to a logged-out guest
// immediately, and LanguageProvider falls back to English.
function renderSelector(selectedWeapons, onChange = vi.fn(), proficientWeaponIds = undefined) {
  render(
    <AuthProvider>
      <LanguageProvider>
        <WeaponSelector
          weapons={WEAPONS}
          selectedWeapons={selectedWeapons}
          onChange={onChange}
          proficientWeaponIds={proficientWeaponIds}
        />
      </LanguageProvider>
    </AuthProvider>,
  );
  return onChange;
}

describe('WeaponSelector', () => {
  it('groups weapons by category and shows no quantity/equip controls until carried', () => {
    renderSelector([]);

    expect(screen.getByText('Simple melee')).toBeInTheDocument();
    expect(screen.getByText('Martial melee')).toBeInTheDocument();
    expect(screen.getByText('Dagger')).toBeInTheDocument();
    expect(screen.queryByLabelText('Increase Dagger quantity')).not.toBeInTheDocument();
    expect(screen.queryByText('Equipped')).not.toBeInTheDocument();
  });

  it('carrying a weapon adds it with quantity 1 and not equipped', async () => {
    const user = userEvent.setup();
    const onChange = renderSelector([]);

    await user.click(screen.getByText('Dagger').closest('.weapon-carry-btn'));

    expect(onChange).toHaveBeenCalledWith([{ id: 1, quantity: 1, equipped: false }]);
  });

  it('clicking an already-carried weapon drops it from the selection', async () => {
    const user = userEvent.setup();
    const onChange = renderSelector([{ id: 1, quantity: 2, equipped: true }]);

    await user.click(screen.getByText('Dagger').closest('.weapon-carry-btn'));

    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('increasing quantity keeps other entries untouched, and quantity cannot go below 1', async () => {
    const user = userEvent.setup();
    const onChange = renderSelector([
      { id: 1, quantity: 1, equipped: false },
      { id: 2, quantity: 3, equipped: false },
    ]);

    expect(screen.getByLabelText('Decrease Dagger quantity')).toBeDisabled();

    await user.click(screen.getByLabelText('Increase Dagger quantity'));
    expect(onChange).toHaveBeenCalledWith([
      { id: 1, quantity: 2, equipped: false },
      { id: 2, quantity: 3, equipped: false },
    ]);
  });

  it('toggling the equipped checkbox updates only that weapon', async () => {
    const user = userEvent.setup();
    const onChange = renderSelector([{ id: 1, quantity: 1, equipped: false }]);

    const daggerRow = screen.getByText('Dagger').closest('.weapon-row');
    await user.click(within(daggerRow).getByRole('checkbox', { name: 'Equipped' }));

    expect(onChange).toHaveBeenCalledWith([{ id: 1, quantity: 1, equipped: true }]);
  });

  it('flags weapons outside the proficient list in red, without blocking them', async () => {
    const user = userEvent.setup();
    // A Wizard is proficient with the dagger but not the longsword (PHB).
    const onChange = renderSelector([], vi.fn(), [1]);

    const longswordRow = screen.getByText('Longsword').closest('.weapon-row');
    expect(longswordRow).toHaveClass('not-proficient');
    expect(within(longswordRow).getByText('Not proficient')).toBeInTheDocument();
    const daggerRow = screen.getByText('Dagger').closest('.weapon-row');
    expect(daggerRow).not.toHaveClass('not-proficient');
    expect(within(daggerRow).queryByText('Not proficient')).not.toBeInTheDocument();

    await user.click(within(longswordRow).getByRole('button', { pressed: false }));
    expect(onChange).toHaveBeenCalledWith([{ id: 2, quantity: 1, equipped: false }]);
  });

  it('shows no proficiency flags when no proficient list is given', () => {
    renderSelector([]);

    expect(screen.queryByText('Not proficient')).not.toBeInTheDocument();
  });
});
