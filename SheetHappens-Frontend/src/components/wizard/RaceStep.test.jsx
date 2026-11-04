import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import RaceStep, { RACE_STEP_DEFAULT_VALUE } from './RaceStep';

const ABILITIES = [
  { id: 1, name: 'Strength' },
  { id: 2, name: 'Dexterity' },
  { id: 3, name: 'Constitution' },
  { id: 4, name: 'Intelligence' },
  { id: 5, name: 'Wisdom' },
  { id: 6, name: 'Charisma' },
];
const SKILLS = [
  { id: 1, name: 'Acrobatics' },
  { id: 2, name: 'Athletics' },
];
const LANGUAGES = [
  { id: 1, name: 'Common' },
  { id: 2, name: 'Elvish' },
  { id: 3, name: 'Draconic' },
];
const DRACONIC_ANCESTRIES = [{ id: 1, name: 'Red Dragon', damage_type: 'fire', breath_shape: 'cone', save_ability_id: 2 }];
const SPELLS = [
  { id: 1, name: 'Fire Bolt', level: 0, school: 'Evocation', description: 'You hurl a mote of fire.', classes: [{ id: 10, name: 'Wizard' }] },
  { id: 2, name: 'Sacred Flame', level: 0, classes: [{ id: 11, name: 'Cleric' }] },
];

const HUMAN = {
  id: 1,
  name: 'Human',
  speed: 30,
  size: 'Medium',
  darkvision_range: null,
  extra_skill_choice_count: 0,
  extra_language_choice_count: 1,
  extra_ability_choice_count: 0,
  extra_ability_choice_amount: 0,
  has_draconic_ancestry_choice: false,
  ability_bonuses: [],
  features: [],
  subraces: [],
  languages: [{ id: 1, name: 'Common' }],
};

const HALF_ELF = {
  id: 2,
  name: 'Half-Elf',
  speed: 30,
  size: 'Medium',
  darkvision_range: 60,
  extra_skill_choice_count: 2,
  extra_language_choice_count: 1,
  extra_ability_choice_count: 2,
  extra_ability_choice_amount: 1,
  has_draconic_ancestry_choice: false,
  ability_bonuses: [{ id: 6, name: 'Charisma', pivot: { bonus_value: 2 } }],
  features: [{ id: 202, name: 'Fey Ancestry' }],
  subraces: [],
  languages: [{ id: 1, name: 'Common' }],
};

const ELF = {
  id: 3,
  name: 'Elf',
  speed: 30,
  size: 'Medium',
  darkvision_range: null,
  extra_skill_choice_count: 0,
  extra_language_choice_count: 0,
  extra_ability_choice_count: 0,
  extra_ability_choice_amount: 0,
  has_draconic_ancestry_choice: false,
  ability_bonuses: [{ id: 2, name: 'Dexterity', pivot: { bonus_value: 2 } }],
  features: [{ id: 203, name: 'Fey Ancestry' }],
  languages: [{ id: 1, name: 'Common' }, { id: 2, name: 'Elvish' }],
  subraces: [
    {
      id: 101,
      race_id: 3,
      name: 'High Elf',
      speed_override: null,
      darkvision_override: 60,
      grants_wizard_cantrip: true,
      extra_language_choice_count: 1,
      ability_bonuses: [{ id: 4, name: 'Intelligence', pivot: { bonus_value: 1 } }],
      features: [{ id: 204, name: 'Trance' }],
    },
  ],
};

const DRAGONBORN = {
  id: 4,
  name: 'Dragonborn',
  speed: 30,
  size: 'Medium',
  darkvision_range: null,
  extra_skill_choice_count: 0,
  extra_language_choice_count: 0,
  extra_ability_choice_count: 0,
  extra_ability_choice_amount: 0,
  has_draconic_ancestry_choice: true,
  ability_bonuses: [{ id: 1, name: 'Strength', pivot: { bonus_value: 2 } }],
  features: [{ id: 205, name: 'Breath Weapon' }],
  subraces: [],
  languages: [{ id: 1, name: 'Common' }, { id: 3, name: 'Draconic' }],
};

const RACES = [HUMAN, HALF_ELF, ELF, DRAGONBORN];

// Stateful wrapper so a sequence of interactions (pick race, then pick its
// sub-choices) can be tested the way the orchestrator will actually drive
// this component, instead of re-rendering with hand-built `value` objects
// for every step.
function Harness({ onChangeSpy }) {
  const [value, setValue] = useState(RACE_STEP_DEFAULT_VALUE);
  function handleChange(next) {
    setValue(next);
    onChangeSpy(next);
  }
  return (
    <RaceStep
      races={RACES}
      abilities={ABILITIES}
      skills={SKILLS}
      languages={LANGUAGES}
      draconicAncestries={DRACONIC_ANCESTRIES}
      spells={SPELLS}
      value={value}
      onChange={handleChange}
    />
  );
}

function renderHarness() {
  const onChangeSpy = vi.fn();
  render(
    <AuthProvider>
      <LanguageProvider>
        <Harness onChangeSpy={onChangeSpy} />
      </LanguageProvider>
    </AuthProvider>,
  );
  return onChangeSpy;
}

describe('RaceStep', () => {
  it('renders every race and selecting one reports the raceId with every sub-choice reset', async () => {
    const user = userEvent.setup();
    const onChangeSpy = renderHarness();

    expect(screen.getByText('Human')).toBeInTheDocument();
    expect(screen.getByText('Dragonborn')).toBeInTheDocument();

    await user.click(screen.getByText('Human'));

    expect(onChangeSpy).toHaveBeenCalledWith({ ...RACE_STEP_DEFAULT_VALUE, raceId: 1 });
  });

  it('only shows a subrace picker for a race that has subraces', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByText('Human'));
    expect(screen.queryByText('Choose a subrace')).not.toBeInTheDocument();

    await user.click(screen.getByText('Elf'));
    expect(screen.getByText('Choose a subrace')).toBeInTheDocument();
    expect(screen.getByText('High Elf')).toBeInTheDocument();
  });

  it('only shows the draconic ancestry picker for a race with has_draconic_ancestry_choice', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByText('Elf'));
    expect(screen.queryByText('Choose a draconic ancestry')).not.toBeInTheDocument();

    await user.click(screen.getByText('Dragonborn'));
    expect(screen.getByText('Choose a draconic ancestry')).toBeInTheDocument();
    expect(screen.getByText('Red Dragon')).toBeInTheDocument();
  });

  it('only shows the wizard cantrip picker once a cantrip-granting subrace is chosen', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByText('Elf'));
    expect(screen.queryByText('Choose a cantrip')).not.toBeInTheDocument();

    await user.click(screen.getByText('High Elf'));
    expect(screen.getByText('Choose a cantrip')).toBeInTheDocument();
    // Only wizard-classed level-0 spells are offered, not Sacred Flame (Cleric).
    expect(screen.getByText('Fire Bolt')).toBeInTheDocument();
    expect(screen.queryByText('Sacred Flame')).not.toBeInTheDocument();
  });

  it("gives the High Elf's cantrip choices the sheet's spell hover (level, school, description)", async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByText('Elf'));
    await user.click(screen.getByText('High Elf'));

    const fireBoltHover = within(screen.getByRole('button', { name: 'Fire Bolt' }).closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(fireBoltHover).toHaveTextContent('Cantrip · Evocation');
    expect(fireBoltHover).toHaveTextContent('You hurl a mote of fire.');
  });

  it('keeps the non-spell choices (e.g. bonus languages) without a spell hover', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByText('Human'));

    const languageChoice = screen.getAllByRole('button').find((button) => button.classList.contains('skill-check'));
    expect(languageChoice.closest('.dnd-tooltip-anchor')).toBeNull();
  });

  it('the Half-Elf ability bonus picker excludes the ability with a fixed bonus and enforces the choice count', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByText('Half-Elf'));
    expect(screen.getByText('Choose your ability bonuses')).toBeInTheDocument();

    // Charisma already has Half-Elf's fixed +2, so it must not be offered
    // again as a bonus-choice option.
    const abilityList = screen.getByText('Choose your ability bonuses').closest('.wizard-substep');
    expect(abilityList).not.toBeNull();
    expect(screen.queryByText('Charisma', { selector: '.skill-check-list .name' })).not.toBeInTheDocument();

    await user.click(screen.getByText('Strength'));
    await user.click(screen.getByText('Dexterity'));
    // The hint paragraph combines the static instructions and the dynamic
    // remaining/all-chosen count as sibling text nodes, so check its whole
    // text content rather than an exact node match.
    expect(screen.getByText('Choose your ability bonuses').nextElementSibling.textContent).toContain('All chosen');

    // A third pick beyond extra_ability_choice_count (2) is disabled.
    const constitutionButton = screen.getByText('Constitution').closest('button');
    expect(constitutionButton).toBeDisabled();
  });

  it('only shows the bonus-skill picker for a race with extra_skill_choice_count > 0', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByText('Human'));
    expect(screen.queryByText('Choose bonus skills')).not.toBeInTheDocument();

    await user.click(screen.getByText('Half-Elf'));
    expect(screen.getByText('Choose bonus skills')).toBeInTheDocument();
  });

  it('shows a live summary with combined ability bonuses, speed and traits', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByText('Dragonborn'));

    const summary = screen.getByText('Race summary').closest('.card');
    expect(summary).not.toBeNull();
    expect(summary.textContent).toContain('30 ft.');
    expect(summary.textContent).toContain('+2 STR');
    expect(summary.textContent).toContain('Breath Weapon');
  });

  it("lists each race's traits in its card's hover as titled sub-sections", () => {
    renderHarness();

    const dragonbornTooltip = within(screen.getByText('Dragonborn').closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(dragonbornTooltip.querySelector('.dnd-tooltip-sections-title')).toHaveTextContent('Racial traits');
    expect([...dragonbornTooltip.querySelectorAll('.dnd-tooltip-section-title')].map((title) => title.textContent)).toEqual([
      'Breath Weapon',
    ]);
    // The traits are no longer folded into the plain-text line.
    expect(dragonbornTooltip.querySelector('.dnd-tooltip-extra')).not.toHaveTextContent('Breath Weapon');

    const humanTooltip = within(screen.getByText('Human').closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(humanTooltip.querySelector('.dnd-tooltip-sections-title')).toBeNull();
  });
});
