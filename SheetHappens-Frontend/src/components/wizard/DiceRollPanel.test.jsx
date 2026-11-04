// @3d-dice/dice-box needs a real WebGL canvas and loads WASM/texture
// assets — none of which exist in jsdom — so it's mocked here. What's under
// test is DiceRollPanel's own contract: it rolls six { qty: 4, sides: 6 }
// groups, turns whatever dice-box resolves with into six ability scores via
// scoresFromDiceResults (see abilityScoreMethods.test.js for that math's own
// coverage), and only reveals its children once a roll has actually landed.
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import DiceRollPanel from './DiceRollPanel';

const rollMock = vi.fn();
const initMock = vi.fn().mockResolvedValue(undefined);
const clearMock = vi.fn();

vi.mock('@3d-dice/dice-box', () => ({
  default: class DiceBoxMock {
    constructor() {
      this.init = initMock;
      this.roll = rollMock;
      this.clear = clearMock;
    }
  },
}));

// DiceRollPanel now reads translated copy via useLanguage(), which needs a
// <LanguageProvider> ancestor; LanguageProvider itself reads the current
// user through the real (unmocked) useAuth(), so it needs a real
// <AuthProvider> too. With no stored token, AuthProvider settles to a
// logged-out guest immediately, and LanguageProvider falls back to English.
function renderWithProviders(ui) {
  return render(
    <AuthProvider>
      <LanguageProvider>{ui}</LanguageProvider>
    </AuthProvider>,
  );
}

function makeGroupResults(scores) {
  return scores.flatMap((total, groupId) => {
    // Any 4 values that drop-lowest-sum to `total`: 3 dice at 1 (dropped
    // implicitly isn't how it works, so use three equal + a top-up die).
    const base = Math.floor(total / 3);
    const remainder = total - base * 3;
    return [
      { groupId, value: 1 }, // always the dropped lowest
      { groupId, value: base },
      { groupId, value: base },
      { groupId, value: base + remainder },
    ];
  });
}

describe('DiceRollPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('only reveals its children after a successful roll', () => {
    renderWithProviders(
      <DiceRollPanel hasRolled={false} onRolled={() => {}}>
        <div>assignment ui</div>
      </DiceRollPanel>,
    );

    expect(screen.queryByText('assignment ui')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Roll for scores' })).toBeInTheDocument();
  });

  it('rolls six 4d6 groups and reports the drop-lowest score for each', async () => {
    rollMock.mockResolvedValue(makeGroupResults([18, 12, 9, 15, 6, 10]));
    const onRolled = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(
      <DiceRollPanel hasRolled={false} onRolled={onRolled}>
        <div>assignment ui</div>
      </DiceRollPanel>,
    );

    await user.click(screen.getByRole('button', { name: 'Roll for scores' }));

    await waitFor(() => expect(onRolled).toHaveBeenCalledWith([18, 12, 9, 15, 6, 10]));
    expect(rollMock).toHaveBeenCalledWith(Array(6).fill({ qty: 4, sides: 6 }));
    expect(initMock).toHaveBeenCalledTimes(1);
  });

  it('shows children once hasRolled is true, and disables further rolling', () => {
    renderWithProviders(
      <DiceRollPanel hasRolled onRolled={() => {}}>
        <div>assignment ui</div>
      </DiceRollPanel>,
    );

    expect(screen.getByText('assignment ui')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Roll for scores' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Reroll' })).not.toBeInTheDocument();
  });

  it('shows an error and keeps the roll button usable if dice-box fails to load', async () => {
    rollMock.mockRejectedValue(new Error('WebGL unavailable'));
    const user = userEvent.setup();
    renderWithProviders(
      <DiceRollPanel hasRolled={false} onRolled={() => {}}>
        <div>assignment ui</div>
      </DiceRollPanel>,
    );

    await user.click(screen.getByRole('button', { name: 'Roll for scores' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't load the dice roller/i);
    expect(screen.getByRole('button', { name: 'Roll for scores' })).toBeEnabled();
  });
});
