// Class-level 1st-level choices beyond skills (SkillsStep) and subclass
// (folded into ClassStep) — branches purely on the selected class's own
// data flags (has_fighting_style_choice, spellcasting_ability_id,
// cantrips_known_at_creation, spellbook_spells_at_creation), never on the
// class's name, so a future class row with the same flags gets the same UI
// for free.
//
// Every class also picks its optional starting weapons here, with the
// weapons it isn't proficient with flagged in red (allowed, per the PHB).
//
// Rogue's Expertise choice is deliberately not handled here — it lives in
// SkillsStep (owned by another process on this branch) since it operates on
// the character's already-chosen skill proficiencies, not on class-level
// reference data.
import { Fragment } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import InfoTip from '../character/InfoTip';
import SpellTooltip from '../character/SpellTooltip';
import WeaponSelector from '../character/WeaponSelector';

/**
 * Empty value of the class options step.
 *
 * @type {{fightingStyleId: ?number, cantripIds: number[], spellbookSpellIds: number[], weapons: object[]}}
 */
export const CLASS_OPTIONS_STEP_DEFAULT_VALUE = {
  fightingStyleId: null,
  cantripIds: [],
  spellbookSpellIds: [],
  weapons: [],
};

/**
 * Checkbox-style multi-choice list.
 * @param {object} props
 * @param {(item: object, choice: React.ReactElement) => React.ReactNode} [props.tooltip]
 *   wraps each choice in a hover (e.g. a spell's SpellTooltip).
 */
function ChoiceList({ items, selectedIds, disabledMore, onToggle, label, tooltip }) {
  return (
    <div className="skill-check-list">
      {items.map((item) => {
        const checked = selectedIds.includes(item.id);
        const disabled = !checked && disabledMore;
        const choice = (
          <button
            type="button"
            className={`skill-check ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}`}
            onClick={() => !disabled && onToggle(item.id)}
            disabled={disabled}
            aria-pressed={checked}
          >
            <span className="box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </span>
            <span className="name">{label(item)}</span>
          </button>
        );
        return <Fragment key={item.id}>{tooltip ? tooltip(item, choice) : choice}</Fragment>;
      })}
    </div>
  );
}

/**
 * Wizard step for the class's level 1 choices: fighting style, cantrips, spellbook spells
 * and starting weapons. What is shown depends on the class's data flags, not its name.
 *
 * @param {object} props
 * @param {object} props.classInfo - Selected class.
 * @param {object[]} [props.fightingStyles] - Fighting styles from the reference data.
 * @param {object[]} [props.spells] - All spells, filtered here by class and level.
 * @param {object[]} [props.weapons] - All weapons.
 * @param {number[]} [props.proficientWeaponIds] - Weapons the character is proficient with.
 * @param {object} props.value - Current step value (see CLASS_OPTIONS_STEP_DEFAULT_VALUE).
 * @param {function(object): void} props.onChange - Called with the updated value.
 * @returns {JSX.Element} The class options step.
 */
export default function ClassOptionsStep({
  classInfo,
  fightingStyles = [],
  spells = [],
  weapons = [],
  proficientWeaponIds = [],
  value,
  onChange,
}) {
  const { t, tr } = useLanguage();

  /**
   * Merges changed fields into the step value and reports it to the parent.
   *
   * @param {object} patch - The fields that changed.
   * @returns {void}
   */
  function update(patch) {
    onChange({ ...value, ...patch });
  }

  // fightingStyleDescriptions is keyed by style *name*, not by the English
  // description — translateReferenceValue falls back to the value it was
  // given (the name) when no entry exists for the active language, so a
  // miss is detected by comparing against that and the raw English
  // description is shown instead (same pattern as CharacterSheetPage's
  // featureDescription()).
  /**
   * Translated description of a fighting style, or the English one if no translation exists.
   *
   * @param {{name: string, description: string}} style - The fighting style.
   * @returns {string} The description to show.
   */
  function fightingStyleDescription(style) {
    const translated = tr('fightingStyleDescriptions', style.name);
    return translated === style.name ? style.description : translated;
  }

  const hasFightingStyle = Boolean(classInfo.has_fighting_style_choice);
  // Cleric-shaped: casts, knows cantrips, but has no separate spellbook
  // (its "known spells" is its whole domain spell list, not a creation
  // choice). Wizard-shaped: casts and has a spellbook to fill at creation.
  const isClericLike = Boolean(classInfo.spellcasting_ability_id) && classInfo.cantrips_known_at_creation > 0 && classInfo.spellbook_spells_at_creation === 0;
  const isWizardLike = Boolean(classInfo.spellcasting_ability_id) && classInfo.spellbook_spells_at_creation > 0;
  const showFeatureSummary = !hasFightingStyle && !isClericLike && !isWizardLike;

  // Filtered here (not by the caller) so the orchestrator can pass the same
  // flat spell list it already fetched for RaceStep's High-Elf cantrip pick.
  const cantripChoices = spells.filter(
    (spell) => spell.level === 0 && (spell.classes ?? []).some((klass) => klass.id === classInfo.id),
  );
  const spellbookChoices = spells.filter(
    (spell) => spell.level === 1 && (spell.classes ?? []).some((klass) => klass.id === classInfo.id),
  );
  const maxCantrips = classInfo.cantrips_known_at_creation ?? 0;
  const maxSpellbookSpells = classInfo.spellbook_spells_at_creation ?? 0;

  /**
   * Adds or removes a cantrip, up to the class's number of cantrips known.
   *
   * @param {number} spellId - Cantrip to toggle.
   * @returns {void}
   */
  function toggleCantrip(spellId) {
    const current = value.cantripIds;
    if (current.includes(spellId)) {
      update({ cantripIds: current.filter((id) => id !== spellId) });
    } else if (current.length < maxCantrips) {
      update({ cantripIds: [...current, spellId] });
    }
  }

  /**
   * Adds or removes a 1st-level spell from the spellbook, up to the class's limit.
   *
   * @param {number} spellId - Spell to toggle.
   * @returns {void}
   */
  function toggleSpellbookSpell(spellId) {
    const current = value.spellbookSpellIds;
    if (current.includes(spellId)) {
      update({ spellbookSpellIds: current.filter((id) => id !== spellId) });
    } else if (current.length < maxSpellbookSpells) {
      update({ spellbookSpellIds: [...current, spellId] });
    }
  }

  const level1Features = (classInfo.features ?? []).filter((feature) => feature.pivot?.level_required === 1);

  return (
    <section className="wizard-step">
      <h3 className="wizard-step-title">{t('wizard.classOptions.title')}</h3>
      <p className="wizard-step-hint">{t('wizard.classOptions.hint', { className: tr('classes', classInfo.name) })}</p>

      {hasFightingStyle && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.classOptions.fightingStyleTitle')}
            <InfoTip concept="fightingStyle" />
          </h4>
          <p className="wizard-step-hint">{t('wizard.classOptions.fightingStyleHint')}</p>
          <div className="option-grid">
            {fightingStyles.map((style) => {
              const selected = style.id === value.fightingStyleId;
              return (
                <button
                  type="button"
                  key={style.id}
                  className={`option-card ${selected ? 'selected' : ''}`}
                  onClick={() => update({ fightingStyleId: style.id })}
                  aria-pressed={selected}
                >
                  <div className="option-card-body">
                    <div className="option-name">{tr('fightingStyles', style.name)}</div>
                    <p className="option-desc">{fightingStyleDescription(style)}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(isClericLike || isWizardLike) && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.classOptions.cantripsTitle')}
            <InfoTip concept="cantrip" />
          </h4>
          <p className="wizard-step-hint">
            {t('wizard.classOptions.cantripsHint', { count: maxCantrips })}{' '}
            {value.cantripIds.length >= maxCantrips
              ? t('wizard.choice.allChosen')
              : t('wizard.choice.remaining', { remaining: maxCantrips - value.cantripIds.length })}
          </p>
          <ChoiceList
            items={cantripChoices}
            selectedIds={value.cantripIds}
            disabledMore={value.cantripIds.length >= maxCantrips}
            onToggle={toggleCantrip}
            label={(spell) => tr('spells', spell.name)}
            tooltip={(spell, choice) => <SpellTooltip spell={spell}>{choice}</SpellTooltip>}
          />
          {isClericLike && <p className="wizard-hint" style={{ marginTop: 20 }}>{t('wizard.classOptions.clericNote')}</p>}
        </div>
      )}

      {isWizardLike && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.classOptions.spellbookTitle')}
            <InfoTip concept="spellbook" />
          </h4>
          <p className="wizard-step-hint">
            {t('wizard.classOptions.spellbookHint', { count: maxSpellbookSpells })}{' '}
            {value.spellbookSpellIds.length >= maxSpellbookSpells
              ? t('wizard.choice.allChosen')
              : t('wizard.choice.remaining', { remaining: maxSpellbookSpells - value.spellbookSpellIds.length })}
          </p>
          <ChoiceList
            items={spellbookChoices}
            selectedIds={value.spellbookSpellIds}
            disabledMore={value.spellbookSpellIds.length >= maxSpellbookSpells}
            onToggle={toggleSpellbookSpell}
            label={(spell) => tr('spells', spell.name)}
            tooltip={(spell, choice) => <SpellTooltip spell={spell}>{choice}</SpellTooltip>}
          />
        </div>
      )}

      {showFeatureSummary && (
        <div className="card">
          <div className="block-title">{t('wizard.classOptions.featuresTitle')}</div>
          <div className="option-tags">
            {level1Features.map((feature) => (
              <span className="pill" key={feature.id}>
                {tr('features', feature.name)}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="wizard-substep">
        <h4 className="wizard-substep-title">{t('weapon.chooseTitle')}</h4>
        <p className="wizard-step-hint">{t('weapon.chooseHint')}</p>
        <p className="wizard-hint">{t('weapon.proficiencyHint')}</p>
        <WeaponSelector
          weapons={weapons}
          selectedWeapons={value.weapons}
          onChange={(nextWeapons) => update({ weapons: nextWeapons })}
          proficientWeaponIds={proficientWeaponIds}
        />
      </div>
    </section>
  );
}
