import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SpellTooltip from './SpellTooltip';

// Only the active language matters here, so useLanguage is stubbed with the
// real translators instead of mounting the Auth/Language providers.
let currentLanguage = 'en';
vi.mock('../../context/LanguageContext', async () => {
  const { translate } = await import('../../translations/translate');
  const { translateReferenceValue } = await import('../../translations/referenceData');
  return {
    useLanguage: () => ({
      language: currentLanguage,
      t: (key, params) => translate(currentLanguage, key, params),
      tr: (category, value) => translateReferenceValue(currentLanguage, category, value),
    }),
  };
});

const tooltipOf = (text) => within(screen.getByText(text).closest('.dnd-tooltip-anchor')).getByRole('tooltip');

describe('SpellTooltip', () => {
  beforeEach(() => {
    currentLanguage = 'en';
  });

  it("shows a cantrip's school and description, with the spell name as the anchor by default", () => {
    render(<SpellTooltip spell={{ name: 'Fire Bolt', level: 0, school: 'Evocation', description: 'You hurl a mote of fire.' }} />);

    const tooltip = tooltipOf('Fire Bolt');
    expect(tooltip).toHaveTextContent('Cantrip · Evocation');
    expect(tooltip).toHaveTextContent('You hurl a mote of fire.');
  });

  it("shows a leveled spell's level and wraps the given children instead of the name", () => {
    render(
      <SpellTooltip spell={{ name: 'Magic Missile', level: 1, school: 'Evocation', description: 'Three darts of force.' }} className="spell-tip">
        <button type="button">Pick</button>
      </SpellTooltip>,
    );

    expect(screen.getByRole('button', { name: 'Pick' }).closest('.dnd-tooltip-anchor')).toHaveClass('spell-tip');
    expect(tooltipOf('Pick')).toHaveTextContent('Level 1 · Evocation');
    expect(tooltipOf('Pick')).toHaveTextContent('Three darts of force.');
  });

  it('still renders a hover when the spell has no school or description', () => {
    render(<SpellTooltip spell={{ name: 'Mystery', level: 0 }} />);

    expect(tooltipOf('Mystery')).toHaveTextContent('Cantrip ·');
  });

  it('shows the name, level line and description in French', () => {
    currentLanguage = 'fr';
    render(<SpellTooltip spell={{ name: 'Fire Bolt', level: 0, school: 'Evocation', description: 'You hurl a mote of fire.' }} />);

    const tooltip = tooltipOf('Trait de feu');
    expect(tooltip).toHaveTextContent('Sort mineur · Évocation');
    expect(tooltip).toHaveTextContent('Vous lancez un trait de feu');
    expect(tooltip).not.toHaveTextContent('You hurl a mote of fire.');
  });

  it('falls back to the English description for a spell with no French translation', () => {
    currentLanguage = 'fr';
    render(<SpellTooltip spell={{ name: 'Wish', level: 9, school: 'Conjuration', description: 'The mightiest spell.' }} />);

    const tooltip = tooltipOf('Wish');
    expect(tooltip).toHaveTextContent('Niveau 9 · Invocation');
    expect(tooltip).toHaveTextContent('The mightiest spell.');
  });
});
