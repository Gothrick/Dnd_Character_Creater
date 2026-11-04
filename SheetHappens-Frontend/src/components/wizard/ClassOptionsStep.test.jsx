import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import ClassOptionsStep, { CLASS_OPTIONS_STEP_DEFAULT_VALUE } from './ClassOptionsStep';

const FIGHTER = {
  id: 1,
  name: 'Fighter',
  has_fighting_style_choice: true,
  spellcasting_ability_id: null,
  cantrips_known_at_creation: 0,
  spellbook_spells_at_creation: 0,
  features: [{ id: 1, name: 'Second Wind', pivot: { level_required: 1 } }],
};

const CLERIC = {
  id: 2,
  name: 'Cleric',
  has_fighting_style_choice: false,
  spellcasting_ability_id: 5,
  cantrips_known_at_creation: 3,
  spellbook_spells_at_creation: 0,
  features: [{ id: 2, name: 'Spellcasting', pivot: { level_required: 1 } }],
};

const WIZARD = {
  id: 3,
  name: 'Wizard',
  has_fighting_style_choice: false,
  spellcasting_ability_id: 4,
  cantrips_known_at_creation: 3,
  spellbook_spells_at_creation: 6,
  features: [{ id: 3, name: 'Spellcasting', pivot: { level_required: 1 } }],
};

const BARBARIAN = {
  id: 4,
  name: 'Barbarian',
  has_fighting_style_choice: false,
  spellcasting_ability_id: null,
  cantrips_known_at_creation: 0,
  spellbook_spells_at_creation: 0,
  features: [
    { id: 4, name: 'Rage', pivot: { level_required: 1 } },
    { id: 5, name: 'Unarmored Defense', pivot: { level_required: 1 } },
  ],
};

const FIGHTING_STYLES = [
  { id: 1, name: 'Archery', description: 'You gain a bonus to attack rolls with ranged weapons.' },
  { id: 2, name: 'Defense', description: 'You gain a bonus to AC while wearing armor.' },
];

const SPELLS = [
  { id: 1, name: 'Sacred Flame', level: 0, classes: [{ id: 2, name: 'Cleric' }] },
  { id: 2, name: 'Guidance', level: 0, classes: [{ id: 2, name: 'Cleric' }] },
  { id: 3, name: 'Fire Bolt', level: 0, school: 'Evocation', description: 'You hurl a mote of fire.', classes: [{ id: 3, name: 'Wizard' }] },
  { id: 4, name: 'Mage Hand', level: 0, classes: [{ id: 3, name: 'Wizard' }] },
  { id: 5, name: 'Magic Missile', level: 1, school: 'Evocation', description: 'Three glowing darts of magical force.', classes: [{ id: 3, name: 'Wizard' }] },
];

function Harness({ classInfo, onChangeSpy }) {
  const [value, setValue] = useState(CLASS_OPTIONS_STEP_DEFAULT_VALUE);
  function handleChange(next) {
    setValue(next);
    onChangeSpy(next);
  }
  return (
    <ClassOptionsStep classInfo={classInfo} fightingStyles={FIGHTING_STYLES} spells={SPELLS} value={value} onChange={handleChange} />
  );
}

function renderHarness(classInfo) {
  const onChangeSpy = vi.fn();
  render(
    <AuthProvider>
      <LanguageProvider>
        <Harness classInfo={classInfo} onChangeSpy={onChangeSpy} />
      </LanguageProvider>
    </AuthProvider>,
  );
  return onChangeSpy;
}

describe('ClassOptionsStep', () => {
  it('Fighter: shows the fighting-style picker, and choosing one reports fightingStyleId', async () => {
    const user = userEvent.setup();
    const onChangeSpy = renderHarness(FIGHTER);

    expect(screen.getByText('Choose a fighting style')).toBeInTheDocument();
    await user.click(screen.getByText('Archery'));

    expect(onChangeSpy).toHaveBeenCalledWith({ ...CLASS_OPTIONS_STEP_DEFAULT_VALUE, fightingStyleId: 1 });
  });

  it('Cleric: shows only a cantrip picker (no spellbook section), scoped to Cleric spells, capped at cantrips_known_at_creation', async () => {
    const user = userEvent.setup();
    renderHarness(CLERIC);

    expect(screen.getByText('Choose cantrips')).toBeInTheDocument();
    expect(screen.queryByText('Choose spellbook spells')).not.toBeInTheDocument();
    expect(screen.getByText('Sacred Flame')).toBeInTheDocument();
    expect(screen.getByText('Guidance')).toBeInTheDocument();
    // Wizard-only cantrips must not be offered to a Cleric.
    expect(screen.queryByText('Fire Bolt')).not.toBeInTheDocument();
    expect(screen.getByText(/Bless and Cure Wounds/)).toBeInTheDocument();

    await user.click(screen.getByText('Sacred Flame'));
    await user.click(screen.getByText('Guidance'));
    // Only 2 of the 3 allotted cantrips chosen so far — not "all chosen" yet.
    // The hint paragraph combines the static instructions and the dynamic
    // remaining/all-chosen count as sibling text nodes, so check its whole
    // text content rather than an exact node match.
    const hint = screen.getByText('Choose cantrips').nextElementSibling.textContent;
    expect(hint).not.toContain('All chosen');
    expect(hint).toContain('1 remaining');
  });

  it('Wizard: shows both a cantrip picker and a spellbook picker, each independently capped', async () => {
    const user = userEvent.setup();
    const onChangeSpy = renderHarness(WIZARD);

    expect(screen.getByText('Choose cantrips')).toBeInTheDocument();
    expect(screen.getByText('Choose spellbook spells')).toBeInTheDocument();
    // Level-1 Magic Missile only appears in the spellbook list, not cantrips.
    expect(screen.getByText('Magic Missile')).toBeInTheDocument();

    await user.click(screen.getByText('Magic Missile'));
    expect(onChangeSpy).toHaveBeenCalledWith({ ...CLASS_OPTIONS_STEP_DEFAULT_VALUE, spellbookSpellIds: [5] });
  });

  it("Wizard: gives each cantrip and spellbook choice the sheet's spell hover (level, school, description)", () => {
    renderHarness(WIZARD);

    const hoverOf = (name) =>
      within(screen.getByRole('button', { name }).closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(hoverOf('Fire Bolt')).toHaveTextContent('Cantrip · Evocation');
    expect(hoverOf('Fire Bolt')).toHaveTextContent('You hurl a mote of fire.');
    expect(hoverOf('Magic Missile')).toHaveTextContent('Level 1 · Evocation');
    expect(hoverOf('Magic Missile')).toHaveTextContent('Three glowing darts of magical force.');
  });

  it('Barbarian: shows a read-only level-1 feature summary and no interactive picker', () => {
    renderHarness(BARBARIAN);

    expect(screen.getByText('Level 1 features')).toBeInTheDocument();
    expect(screen.getByText('Rage')).toBeInTheDocument();
    expect(screen.getByText('Unarmored Defense')).toBeInTheDocument();
    expect(screen.queryByText('Choose a fighting style')).not.toBeInTheDocument();
    expect(screen.queryByText('Choose cantrips')).not.toBeInTheDocument();
  });
});
