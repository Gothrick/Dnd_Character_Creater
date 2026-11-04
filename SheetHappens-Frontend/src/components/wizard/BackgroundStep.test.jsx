import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import BackgroundStep, { BACKGROUND_STEP_DEFAULT_VALUE } from './BackgroundStep';

const ACOLYTE = {
  id: 1,
  name: 'Acolyte',
  feature_name: 'Shelter of the Faithful',
  feature_description: 'You always have a place to stay at a temple of your faith.',
  extra_language_choice_count: 2,
  skills: [{ id: 1, name: 'Insight' }, { id: 2, name: 'Religion' }],
  tools: [],
};

const CRIMINAL = {
  id: 2,
  name: 'Criminal',
  feature_name: 'Criminal Contact',
  feature_description: 'You have a reliable contact in the criminal underworld.',
  extra_language_choice_count: 0,
  tool_choice_category: 'gaming_set',
  skills: [{ id: 3, name: 'Deception' }, { id: 4, name: 'Stealth' }],
  tools: [{ id: 10, name: "Thieves' Tools", category: null }],
};

const BACKGROUNDS = [ACOLYTE, CRIMINAL];

const TOOLS = [
  { id: 20, name: 'Dice Set', category: 'gaming_set' },
  { id: 21, name: 'Playing Card Set', category: 'gaming_set' },
  { id: 10, name: "Thieves' Tools", category: null },
];

const LANGUAGES = [
  { id: 1, name: 'Common' },
  { id: 2, name: 'Elvish' },
];

function Harness({ onChangeSpy }) {
  const [value, setValue] = useState(BACKGROUND_STEP_DEFAULT_VALUE);
  function handleChange(next) {
    setValue(next);
    onChangeSpy(next);
  }
  return (
    <BackgroundStep backgrounds={BACKGROUNDS} tools={TOOLS} languages={LANGUAGES} value={value} onChange={handleChange} />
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

describe('BackgroundStep', () => {
  it('renders every background and selecting one reports its id with sub-choices reset', async () => {
    const user = userEvent.setup();
    const onChangeSpy = renderHarness();

    expect(screen.getByText('Acolyte')).toBeInTheDocument();
    expect(screen.getByText('Criminal')).toBeInTheDocument();

    await user.click(screen.getByText('Acolyte'));

    expect(onChangeSpy).toHaveBeenCalledWith({ ...BACKGROUND_STEP_DEFAULT_VALUE, backgroundId: 1 });
  });

  it("lists each background's skills, tools and feature in its card's hover, with no summary card", () => {
    renderHarness();

    const acolyteTooltip = within(screen.getByText('Acolyte').closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    const sections = [...acolyteTooltip.querySelectorAll('.dnd-tooltip-section')].map((section) => [
      section.querySelector('.dnd-tooltip-section-title').textContent,
      section.querySelector('.dnd-tooltip-section-text').textContent,
    ]);
    expect(sections[0]).toEqual(['Skill proficiencies', 'Insight, Religion']);
    expect(sections.at(-1)[0]).toBe('Shelter of the Faithful');
    expect(document.querySelector('.review-row')).not.toBeInTheDocument();

    // Fixed tool grants get their own sub-section.
    const criminalTooltip = within(screen.getByText('Criminal').closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(criminalTooltip).toHaveTextContent("Tool proficienciesThieves' Tools");
  });

  it('only shows a tool-choice picker for a background with a tool_choice_category', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByText('Acolyte'));
    expect(screen.queryByText('Dice Set')).not.toBeInTheDocument();

    await user.click(screen.getByText('Criminal'));
    expect(screen.getByText('Dice Set')).toBeInTheDocument();
    expect(screen.getByText('Playing Card Set')).toBeInTheDocument();
    // The fixed grant (Thieves' Tools) is shown as a label, not as a pickable option.
    expect(screen.getAllByText("Thieves' Tools").length).toBeGreaterThan(0);
  });

  it('only shows the extra-language picker when extra_language_choice_count > 0', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByText('Criminal'));
    expect(screen.queryByText('Choose extra languages')).not.toBeInTheDocument();

    await user.click(screen.getByText('Acolyte'));
    expect(screen.getByText('Choose extra languages')).toBeInTheDocument();
  });

  it('typing in the personality-trait fields updates value without touching the background choice', async () => {
    const user = userEvent.setup();
    const onChangeSpy = renderHarness();

    await user.click(screen.getByText('Acolyte'));
    onChangeSpy.mockClear();

    await user.type(screen.getByLabelText('Ideals'), 'F');

    expect(onChangeSpy).toHaveBeenCalledWith(expect.objectContaining({ backgroundId: 1, ideals: 'F' }));
  });
});
