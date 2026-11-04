import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import AbilityScoreStep from './AbilityScoreStep';

const ABILITIES = [
  { id: 1, name: 'Strength' },
  { id: 2, name: 'Dexterity' },
];

function baseProps(overrides = {}) {
  return {
    abilities: ABILITIES,
    race: null,
    method: 'point_buy',
    scoresByAbilityId: { 1: 8, 2: 8 },
    dicePool: null,
    onMethodChange: vi.fn(),
    onScoresChange: vi.fn(),
    onDiceRolled: vi.fn(),
    ...overrides,
  };
}

// AbilityScoreStep (and its sub-panels) now read translated copy via
// useLanguage(), which needs a <LanguageProvider> ancestor; LanguageProvider
// itself reads the current user through the real (unmocked) useAuth(), so it
// needs a real <AuthProvider> too. With no stored token, AuthProvider settles
// to a logged-out guest immediately, and LanguageProvider falls back to English.
function renderWithProviders(ui) {
  return render(
    <AuthProvider>
      <LanguageProvider>{ui}</LanguageProvider>
    </AuthProvider>,
  );
}

describe('AbilityScoreStep', () => {
  it('switches which sub-panel renders when a method tab is clicked', async () => {
    const onMethodChange = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<AbilityScoreStep {...baseProps({ onMethodChange })} />);

    expect(screen.getByText('Points remaining')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Manual' }));
    expect(onMethodChange).toHaveBeenCalledWith('manual');
  });

  it('renders the manual entry panel directly when that method is selected', () => {
    renderWithProviders(<AbilityScoreStep {...baseProps({ method: 'manual', scoresByAbilityId: { 1: 10, 2: 10 } })} />);

    expect(screen.getByLabelText('Strength')).toBeInTheDocument();
    expect(screen.queryByText('Points remaining')).not.toBeInTheDocument();
  });

  it("shows the race's bonus as a hint when it grants one", () => {
    const race = {
      name: 'Dwarf',
      ability_bonuses: [{ id: 2, name: 'Dexterity', pivot: { bonus_value: 2 } }],
    };
    renderWithProviders(<AbilityScoreStep {...baseProps({ race })} />);

    expect(screen.getByText(/Dwarf bonus: \+2 DEX/)).toBeInTheDocument();
  });

  it('shows no bonus hint for a race with no ability_bonuses', () => {
    renderWithProviders(<AbilityScoreStep {...baseProps({ race: { name: 'Human', ability_bonuses: [] } })} />);

    expect(screen.queryByText(/bonus:/)).not.toBeInTheDocument();
  });

  it('renders the dice-roll panel, which stays collapsed until a roll lands', () => {
    renderWithProviders(<AbilityScoreStep {...baseProps({ method: 'roll', scoresByAbilityId: {} })} />);

    expect(screen.getByRole('button', { name: 'Roll for scores' })).toBeInTheDocument();
  });

  it('explains each generation method on hover and the step title with an info icon', () => {
    renderWithProviders(<AbilityScoreStep {...baseProps()} />);

    const pointBuyAnchor = screen.getByRole('tab', { name: 'Point buy' }).closest('.dnd-tooltip-anchor');
    expect(pointBuyAnchor.querySelector('[role="tooltip"]')).toHaveTextContent('27 points');
    const standardArrayAnchor = screen.getByRole('tab', { name: 'Standard array' }).closest('.dnd-tooltip-anchor');
    expect(standardArrayAnchor.querySelector('[role="tooltip"]')).toHaveTextContent('15, 14, 13, 12, 10 and 8');
    expect(screen.getByRole('heading', { level: 3 }).querySelector('.info-tip')).toBeInTheDocument();
  });
});
