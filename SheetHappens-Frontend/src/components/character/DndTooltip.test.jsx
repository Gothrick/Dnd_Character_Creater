import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DndTooltip from './DndTooltip';
import InfoTip from './InfoTip';

// Only the active language matters here, so useLanguage is stubbed instead
// of mounting the Auth/Language providers.
let currentLanguage = 'en';
vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ language: currentLanguage }),
}));

describe('DndTooltip', () => {
  beforeEach(() => {
    currentLanguage = 'en';
  });

  it('explains a concept with its title and description, in English by default', () => {
    render(
      <DndTooltip concept="passivePerception">
        <span>12</span>
      </DndTooltip>,
    );

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Passive Perception');
    expect(tooltip).toHaveTextContent('10 + Perception modifier');
    expect(screen.getByText('12').closest('.dnd-tooltip-anchor')).toHaveAttribute('tabindex', '0');
  });

  it('switches to the French text when the interface is in French', () => {
    currentLanguage = 'fr';
    render(
      <DndTooltip concept="spellSaveDc">
        <span>DD 13</span>
      </DndTooltip>,
    );

    expect(screen.getByRole('tooltip')).toHaveTextContent('DD de sauvegarde des sorts');
  });

  it('describes every ability score method the wizard offers', () => {
    render(
      <>
        <DndTooltip concept="pointBuy">a</DndTooltip>
        <DndTooltip concept="standardArray">b</DndTooltip>
        <DndTooltip concept="diceRoll">c</DndTooltip>
        <DndTooltip concept="manualScores">d</DndTooltip>
      </>,
    );

    const tooltips = screen.getAllByRole('tooltip');
    expect(tooltips[0]).toHaveTextContent('27 points');
    expect(tooltips[1]).toHaveTextContent('15, 14, 13, 12, 10 and 8');
    expect(tooltips[2]).toHaveTextContent('three highest');
    expect(tooltips[3]).toHaveTextContent('warning');
  });

  it('shows a label instead of the title, plus a localized extra line', () => {
    currentLanguage = 'fr';
    render(
      <DndTooltip concept="skill" label="Discrétion" extra={{ en: 'Proficient', fr: 'Maîtrisée' }}>
        <span>+7</span>
      </DndTooltip>,
    );

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.querySelector('strong')).toBeNull();
    expect(tooltip).toHaveTextContent('Maîtrisée');
  });

  it('uses the ability description for an ability, and a feature description when given', () => {
    render(
      <>
        <DndTooltip concept="ability" label="Dexterity">DEX</DndTooltip>
        <DndTooltip concept="feature" label="Rage" featureDescription={{ en: 'Enter a rage.', fr: 'Entrer en rage.' }}>
          Rage
        </DndTooltip>
      </>,
    );

    const [ability, feature] = screen.getAllByRole('tooltip');
    expect(ability).toHaveTextContent('Armor Class, initiative');
    expect(feature).toHaveTextContent('Enter a rage.');
  });

  it('falls back to a generic description for an unknown weapon', () => {
    render(<DndTooltip concept="weapon" label="Net">Net</DndTooltip>);

    expect(screen.getByRole('tooltip')).toHaveTextContent('A weapon used to deal damage in combat.');
  });

  // jsdom has no layout: give the anchor a box and the tooltip a height.
  // The window is jsdom's default 1024 × 768.
  function renderSpeedTooltip(anchorBox, tooltipHeight = 80) {
    render(
      <DndTooltip concept="speed">
        <span>Speed 30 ft.</span>
      </DndTooltip>,
    );
    const anchor = screen.getByText('Speed 30 ft.').closest('.dnd-tooltip-anchor');
    anchor.getBoundingClientRect = () => anchorBox;
    const tooltip = screen.getByRole('tooltip');
    Object.defineProperty(tooltip, 'offsetHeight', { configurable: true, get: () => tooltipHeight });
    return { anchor, tooltip };
  }

  const MIDDLE_LEFT = { left: 4, top: 400, width: 60, height: 20, right: 64, bottom: 420 };

  it('fixes the tooltip above its anchor, inside the window, when it opens', () => {
    const { anchor, tooltip } = renderSpeedTooltip(MIDDLE_LEFT);
    expect(tooltip).not.toHaveClass('is-placed');

    fireEvent.focus(anchor);

    // Left clamped to 16; top = 400 - 12 - 80.
    expect(tooltip).toHaveClass('is-placed', 'placement-top');
    expect(tooltip).toHaveStyle({ left: '16px', top: '308px' });
  });

  it('moves below the anchor when it gets too close to the top on scroll', () => {
    const { anchor, tooltip } = renderSpeedTooltip(MIDDLE_LEFT);
    fireEvent.focus(anchor);

    // Room above 50 - 28 = 22 < 80 → below, at 70 + 12.
    anchor.getBoundingClientRect = () => ({ ...MIDDLE_LEFT, top: 50, bottom: 70 });
    fireEvent.scroll(window);

    expect(tooltip).toHaveClass('placement-bottom');
    expect(tooltip).toHaveStyle({ top: '82px' });
    // Arrow on the anchor's center: 34 - 16.
    expect(tooltip.style.getPropertyValue('--arrow-x')).toBe('18px');
  });

  it('opens beside the anchor when it is too tall for above and below', () => {
    // 700px tall: above has 400 - 28 = 372, below 768 - 420 - 28 = 320.
    const { anchor, tooltip } = renderSpeedTooltip(MIDDLE_LEFT, 700);
    fireEvent.focus(anchor);

    // Right of the anchor: 64 + 12. Centered top 410 - 350 = 60, capped so
    // the bottom stays 16px inside the window: 768 - 16 - 700 = 52. The
    // arrow points at the anchor's center: 410 - 52.
    expect(tooltip).toHaveClass('placement-right');
    expect(tooltip).toHaveStyle({ left: '76px', top: '52px' });
    expect(tooltip.style.getPropertyValue('--arrow-y')).toBe('358px');
  });

  it('cancels the offset when an ancestor (e.g. a transform) shifts fixed positioning', () => {
    const { anchor, tooltip } = renderSpeedTooltip(MIDDLE_LEFT);
    // A positioning box 300px right of and 40px below the window origin:
    // the probe fixed at (0, 0) lands there.
    anchor.querySelector('.dnd-tooltip-probe').getBoundingClientRect = () => ({ left: 300, top: 40, width: 0, height: 0 });

    fireEvent.focus(anchor);

    // Intended window position: left 16, top 308.
    expect(tooltip).toHaveStyle({ left: '-284px', top: '268px' });
  });

  it('stays placed after closing, so it fades out where it was', () => {
    const { anchor, tooltip } = renderSpeedTooltip(MIDDLE_LEFT);
    fireEvent.mouseEnter(anchor);
    fireEvent.mouseLeave(anchor);

    expect(tooltip).toHaveClass('is-placed');
  });

  it('renders titled sub-sections after the description', () => {
    render(
      <DndTooltip concept="background" sections={[{ title: 'Criminal Contact', text: 'A reliable contact.' }, { title: 'Ideals', text: 'Freedom.' }]}>
        <span>Criminal</span>
      </DndTooltip>,
    );

    const titles = [...document.querySelectorAll('.dnd-tooltip-section-title')].map((element) => element.textContent);
    expect(titles).toEqual(['Criminal Contact', 'Ideals']);
    expect(screen.getByText('A reliable contact.')).toHaveClass('dnd-tooltip-section-text');
  });

  it('lists chips under their heading and reports opening and closing', () => {
    const onOpenChange = vi.fn();
    render(
      <DndTooltip concept="feature" label="Rage" featureDescription="Enter a rage." chips={['Strength', 'Strength save']} chipsTitle="Affects" onOpenChange={onOpenChange}>
        <span>Rage</span>
      </DndTooltip>,
    );
    const anchor = screen.getByText('Rage', { selector: 'span:not([role])' }).closest('.dnd-tooltip-anchor');

    expect(screen.getByText('Affects')).toHaveClass('dnd-tooltip-chips-title');
    expect([...document.querySelectorAll('.dnd-tooltip-chip')].map((chip) => chip.textContent)).toEqual(['Strength', 'Strength save']);

    fireEvent.mouseEnter(anchor);
    fireEvent.mouseLeave(anchor);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('uses a skill or save its own description when given its English name', () => {
    currentLanguage = 'fr';
    render(
      <>
        <DndTooltip concept="skill" label="Discrétion" detailKey="Stealth">a</DndTooltip>
        <DndTooltip concept="savingThrow" label="Sagesse" detailKey="Wisdom">b</DndTooltip>
        <DndTooltip concept="skill" label="Inconnue" detailKey="Basket Weaving">c</DndTooltip>
      </>,
    );

    const [stealth, wisdom, unknown] = screen.getAllByRole('tooltip');
    expect(stealth).toHaveTextContent('Se cacher, se déplacer en silence');
    expect(wisdom).toHaveTextContent('Résister au charme, à la peur');
    // No specific entry: falls back to the generic skill text.
    expect(unknown).toHaveTextContent('Un jet de d20 pour une tâche précise');
  });

  it('shows an explicit description, or only the chips when the description is hidden', () => {
    render(
      <>
        <DndTooltip concept="spell" label="Fire Bolt" description={{ en: 'A mote of fire.', fr: 'Un trait de feu.' }}>
          a
        </DndTooltip>
        <DndTooltip concept="feature" label="Rage" featureDescription="Enter a rage." hideDescription chips={['Strength']} chipsTitle="Affects">
          b
        </DndTooltip>
      </>,
    );

    const [spell, feature] = screen.getAllByRole('tooltip');
    expect(spell).toHaveTextContent('A mote of fire.');
    expect(feature).not.toHaveTextContent('Enter a rage.');
    expect(feature).toHaveTextContent('AffectsStrength');
    expect(screen.getByText('b').closest('.dnd-tooltip-anchor')).toHaveAttribute('aria-label', 'Rage: Strength');
  });

  it('renders the children alone for an unknown concept', () => {
    render(
      <DndTooltip concept="gold">
        <span>50 gp</span>
      </DndTooltip>,
    );

    expect(screen.getByText('50 gp')).toBeInTheDocument();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});

describe('InfoTip', () => {
  it('renders a focusable "?" icon carrying the concept explanation', () => {
    render(<InfoTip concept="background" />);

    const anchor = screen.getByText('?').closest('.dnd-tooltip-anchor');
    expect(anchor).toHaveClass('info-tip');
    expect(anchor).toHaveAttribute('tabindex', '0');
    expect(anchor).toHaveAttribute('aria-label', expect.stringContaining('Background:'));
    expect(screen.getByRole('tooltip')).toHaveTextContent('two skill proficiencies');
  });
});
