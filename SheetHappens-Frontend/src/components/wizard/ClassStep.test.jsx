import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../context/AuthContext';
import { LanguageProvider } from '../../context/LanguageContext';
import ClassStep from './ClassStep';

const CLASSES = [
  {
    id: 1,
    name: 'Barbarian',
    hit_die: 'd12',
    subclass_level: 3,
    saving_throws: [{ id: 1, name: 'Strength' }, { id: 3, name: 'Constitution' }],
    features: [
      { id: 10, name: 'Rage', description: 'Enter a rage.', pivot: { level_required: 1 } },
      { id: 11, name: 'Unarmored Defense', description: '10 + DEX + CON.', pivot: { level_required: 1 } },
      { id: 12, name: 'Reckless Attack', description: 'Attack recklessly.', pivot: { level_required: 2 } },
    ],
    subclasses: [],
  },
];

// Same provider pattern as the other wizard step tests: a logged-out
// AuthProvider settles immediately and LanguageProvider falls back to English.
function renderStep() {
  render(
    <AuthProvider>
      <LanguageProvider>
        <ClassStep classes={CLASSES} selectedClassId={null} selectedSubclassId={null} onSelectClass={vi.fn()} onSelectSubclass={vi.fn()} />
      </LanguageProvider>
    </AuthProvider>,
  );
}

describe('ClassStep', () => {
  it("lists a class's 1st-level features in its card's hover as titled sub-sections", () => {
    renderStep();

    const tooltip = within(screen.getByText('Barbarian').closest('.dnd-tooltip-anchor')).getByRole('tooltip');
    expect(tooltip.querySelector('.dnd-tooltip-sections-title')).toHaveTextContent('Class features');
    const sections = [...tooltip.querySelectorAll('.dnd-tooltip-section')].map((section) => [
      section.querySelector('.dnd-tooltip-section-title').textContent,
      section.querySelector('.dnd-tooltip-section-text').textContent,
    ]);
    // Level 2's Reckless Attack isn't a creation feature.
    expect(sections.map(([title]) => title)).toEqual(['Rage', 'Unarmored Defense']);
    expect(tooltip.querySelector('.dnd-tooltip-extra')).toHaveTextContent('d12 hit die');
    expect(tooltip.querySelector('.dnd-tooltip-extra')).not.toHaveTextContent('Rage');
  });
});
