// Replaces the "Species" concept — this project's rule is "race", never
// "species" (see AGENTS.md). Ported from the same #species-grid / .option-
// card mock-up SpeciesStep uses, extended with every 2014 PHB race-level
// sub-choice: subrace, draconic ancestry (Dragonborn), a wizard cantrip
// (High Elf), extra ability/skill bonuses (Half-Elf) and extra languages
// (Human/Half-Elf/High-Elf). SpeciesStep itself is untouched here — the
// orchestrator swaps it out for this file.
//
// `value`/`onChange` are a single controlled object rather than one
// prop/callback pair per field, since most of these sub-choices are only
// meaningful together (e.g. picking a new race invalidates the previous
// race's subrace/cantrip/ability picks) — one onChange(nextValue) call per
// change keeps that invalidation logic in one place (see selectRace/
// selectSubrace below) instead of scattered across the parent.
import { Fragment } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import InfoTip from '../character/InfoTip';
import { abilityAbbreviation, sigilFor } from '../../lib/characterRules';
import DndTooltip from '../character/DndTooltip';
import SpellTooltip from '../character/SpellTooltip';
import { featureSections } from '../../lib/featureSections';

// The shape callers should give `value` (and get back via `onChange`).
/**
 * Empty value of the race step: race, subrace and every race-specific sub-choice.
 *
 * @type {{raceId: ?number, subraceId: ?number, draconicAncestryId: ?number, highElfCantripId: ?number, halfElfAbilityBonusAbilityIds: number[], halfElfSkillIds: number[], extraLanguageIds: number[]}}
 */
export const RACE_STEP_DEFAULT_VALUE = {
  raceId: null,
  subraceId: null,
  draconicAncestryId: null,
  highElfCantripId: null,
  halfElfAbilityBonusAbilityIds: [],
  halfElfSkillIds: [],
  extraLanguageIds: [],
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
 * Wizard step for the race and its sub-choices: subrace, draconic ancestry (Dragonborn),
 * wizard cantrip (High Elf), extra ability bonuses and skills (Half-Elf) and extra languages.
 *
 * @param {object} props
 * @param {object[]} props.races - Races from the reference data.
 * @param {object[]} [props.abilities] - The six abilities.
 * @param {object[]} [props.skills] - All skills.
 * @param {object[]} [props.languages] - All languages.
 * @param {object[]} [props.draconicAncestries] - Dragonborn ancestries.
 * @param {object[]} [props.spells] - All spells, filtered here to wizard cantrips.
 * @param {object} props.value - Current step value (see RACE_STEP_DEFAULT_VALUE).
 * @param {function(object): void} props.onChange - Called with the updated value.
 * @returns {JSX.Element} The race step.
 */
export default function RaceStep({
  races,
  abilities = [],
  skills = [],
  languages = [],
  draconicAncestries = [],
  spells = [],
  value,
  onChange,
}) {
  const { language, t, tr } = useLanguage();

  const race = races.find((candidate) => candidate.id === value.raceId) ?? null;
  const subraces = race?.subraces ?? [];
  const subrace = subraces.find((candidate) => candidate.id === value.subraceId) ?? null;

  // Wizard cantrips only, for the High Elf (or any grants_wizard_cantrip
  // subrace)'s free-cantrip pick — filtered here rather than by the caller
  // so the orchestrator only has to fetch and pass the flat spell list once
  // and reuse it across this step and ClassOptionsStep.
  const wizardCantrips = spells.filter(
    (spell) => spell.level === 0 && (spell.classes ?? []).some((klass) => klass.name === 'Wizard'),
  );

  /**
   * Merges changed fields into the step value and reports it to the parent.
   *
   * @param {object} patch - The fields that changed.
   * @returns {void}
   */
  function update(patch) {
    onChange({ ...value, ...patch });
  }

  /**
   * Selects a race and resets every sub-choice of the previous one.
   *
   * @param {number} raceId - Id of the chosen race.
   * @returns {void}
   */
  function selectRace(raceId) {
    // A different race invalidates every sub-choice below it (a new race's
    // subrace list, ability exclusions and language counts are unrelated to
    // the old one's) — reset instead of carrying stale ids forward.
    onChange({ ...RACE_STEP_DEFAULT_VALUE, raceId });
  }

  /**
   * Selects a subrace and resets its cantrip and extra language picks.
   *
   * @param {number} subraceId - Id of the chosen subrace.
   * @returns {void}
   */
  function selectSubrace(subraceId) {
    // The cantrip grant and language count can differ by subrace, so both
    // reset; the ability/skill bonus picks stay (Half-Elf has no subraces,
    // and no seeded race combines both mechanics).
    update({ subraceId, highElfCantripId: null, extraLanguageIds: [] });
  }

  const fixedBonusAbilityIds = new Set((race?.ability_bonuses ?? []).map((ability) => ability.id));
  const maxAbilityChoices = race?.extra_ability_choice_count ?? 0;
  const abilityChoiceAmount = race?.extra_ability_choice_amount ?? 0;
  // Half-Elf: any of the 6 abilities except the one with a fixed bonus (CHA).
  const availableAbilitiesForBonus = abilities.filter((ability) => !fixedBonusAbilityIds.has(ability.id));

  /**
   * Adds or removes an extra ability bonus (Half-Elf), up to the race's limit.
   *
   * @param {number} abilityId - Ability to toggle.
   * @returns {void}
   */
  function toggleAbilityBonus(abilityId) {
    const current = value.halfElfAbilityBonusAbilityIds;
    if (current.includes(abilityId)) {
      update({ halfElfAbilityBonusAbilityIds: current.filter((id) => id !== abilityId) });
    } else if (current.length < maxAbilityChoices) {
      update({ halfElfAbilityBonusAbilityIds: [...current, abilityId] });
    }
  }

  const maxSkillChoices = race?.extra_skill_choice_count ?? 0;

  /**
   * Adds or removes an extra skill (Half-Elf), up to the race's limit.
   *
   * @param {number} skillId - Skill to toggle.
   * @returns {void}
   */
  function toggleBonusSkill(skillId) {
    const current = value.halfElfSkillIds;
    if (current.includes(skillId)) {
      update({ halfElfSkillIds: current.filter((id) => id !== skillId) });
    } else if (current.length < maxSkillChoices) {
      update({ halfElfSkillIds: [...current, skillId] });
    }
  }

  const maxLanguageChoices = (race?.extra_language_choice_count ?? 0) + (subrace?.extra_language_choice_count ?? 0);

  /**
   * Adds or removes an extra language, up to the race and subrace's combined limit.
   *
   * @param {number} languageId - Language to toggle.
   * @returns {void}
   */
  function toggleLanguage(languageId) {
    const current = value.extraLanguageIds;
    if (current.includes(languageId)) {
      update({ extraLanguageIds: current.filter((id) => id !== languageId) });
    } else if (current.length < maxLanguageChoices) {
      update({ extraLanguageIds: [...current, languageId] });
    }
  }

  // Live summary — folded into the bigger sheet preview by the orchestrator
  // later; this is just this step's own preview content.
  const combinedAbilityBonuses = [
    ...(race?.ability_bonuses ?? []),
    ...(subrace?.ability_bonuses ?? []),
    ...value.halfElfAbilityBonusAbilityIds.map((id) => ({
      id,
      name: abilities.find((ability) => ability.id === id)?.name ?? '',
      pivot: { bonus_value: abilityChoiceAmount },
    })),
  ];
  const speed = subrace?.speed_override ?? race?.speed ?? null;
  const darkvision = subrace?.darkvision_override ?? race?.darkvision_range ?? null;
  const traits = [...(race?.features ?? []), ...(subrace?.features ?? [])];

  return (
    <section className="wizard-step">
      <h3 className="wizard-step-title">
        {t('wizard.race.title')}
        <InfoTip concept="species" />
      </h3>
      <p className="wizard-step-hint">{t('wizard.race.hint')}</p>

      <div className="option-grid">
        {races.map((candidate) => {
          const selected = candidate.id === value.raceId;
          const bonuses = candidate.ability_bonuses ?? [];
          const features = candidate.features ?? [];
          const bonusList = bonuses.map((ability) => `+${ability.pivot.bonus_value} ${ability.name}`).join(', ');
          return (
            <DndTooltip
              concept="species"
              key={candidate.id}
              extra={{
                en: bonuses.length ? `Final score impact: ${bonusList}. Each +2 on a score usually means +1 to its modifier, which changes every linked roll.` : 'No ability score bonus. Features may still affect statistics.',
                fr: bonuses.length ? `Impact sur les scores finaux : ${bonusList}. Chaque +2 à un score donne généralement +1 à son modificateur et change tous les jets associés.` : 'Aucun bonus de caractéristique. Les traits peuvent tout de même modifier des statistiques.',
              }}
              sectionsTitle={t('characterSheet.raceTraits')}
              sections={featureSections(features, tr)}
            >
              <button
                type="button"
                className={`option-card ${selected ? 'selected' : ''}`}
                onClick={() => selectRace(candidate.id)}
                aria-pressed={selected}
              >
                <div className="option-card-body">
                  <div className="option-top">
                    <div className="sigil">{sigilFor(candidate.name)}</div>
                    <div>
                      <div className="option-name">{tr('races', candidate.name)}</div>
                      <div className="option-sub">
                        {bonuses
                          .map((ability) => `+${ability.pivot.bonus_value} ${abilityAbbreviation(ability.name, language)}`)
                          .join(' · ') || t('wizard.race.noAbilityBonus')}
                      </div>
                    </div>
                  </div>
                  <div className="option-tags">
                    {features.map((feature) => (
                      <span className="pill" key={feature.id}>
                        {tr('features', feature.name)}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            </DndTooltip>
          );
        })}
      </div>

      {race && subraces.length > 0 && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.race.subraceTitle')}
            <InfoTip concept="subrace" />
          </h4>
          <p className="wizard-step-hint">{t('wizard.race.subraceHint', { raceName: tr('races', race.name) })}</p>
          <div className="option-grid">
            {subraces.map((candidate) => {
              const selected = candidate.id === value.subraceId;
              return (
                <button
                  type="button"
                  key={candidate.id}
                  className={`option-card ${selected ? 'selected' : ''}`}
                  onClick={() => selectSubrace(candidate.id)}
                  aria-pressed={selected}
                >
                  <div className="option-card-body">
                    <div className="option-name">{tr('subraces', candidate.name)}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {race?.has_draconic_ancestry_choice && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.race.draconicAncestryTitle')}
            <InfoTip concept="draconicAncestry" />
          </h4>
          <p className="wizard-step-hint">{t('wizard.race.draconicAncestryHint')}</p>
          <div className="option-grid">
            {draconicAncestries.map((ancestry) => {
              const selected = ancestry.id === value.draconicAncestryId;
              return (
                <button
                  type="button"
                  key={ancestry.id}
                  className={`option-card ${selected ? 'selected' : ''}`}
                  onClick={() => update({ draconicAncestryId: ancestry.id })}
                  aria-pressed={selected}
                >
                  <div className="option-card-body">
                    <div className="option-name">{tr('draconicAncestries', ancestry.name)}</div>
                    <div className="option-sub">
                      {tr('damageTypes', ancestry.damage_type)} · {tr('breathShapes', ancestry.breath_shape)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {subrace?.grants_wizard_cantrip && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.race.cantripTitle')}
            <InfoTip concept="cantrip" />
          </h4>
          <p className="wizard-step-hint">{t('wizard.race.cantripHint')}</p>
          <ChoiceList
            items={wizardCantrips}
            selectedIds={value.highElfCantripId !== null ? [value.highElfCantripId] : []}
            disabledMore={value.highElfCantripId !== null}
            onToggle={(id) => update({ highElfCantripId: value.highElfCantripId === id ? null : id })}
            label={(spell) => tr('spells', spell.name)}
            tooltip={(spell, choice) => <SpellTooltip spell={spell}>{choice}</SpellTooltip>}
          />
        </div>
      )}

      {maxAbilityChoices > 0 && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.race.abilityBonusTitle')}
            <InfoTip concept="abilityScoreIncrease" />
          </h4>
          <p className="wizard-step-hint">
            {t('wizard.race.abilityBonusHint', { count: maxAbilityChoices, amount: abilityChoiceAmount })}{' '}
            {value.halfElfAbilityBonusAbilityIds.length >= maxAbilityChoices
              ? t('wizard.choice.allChosen')
              : t('wizard.choice.remaining', {
                remaining: maxAbilityChoices - value.halfElfAbilityBonusAbilityIds.length,
              })}
          </p>
          <ChoiceList
            items={availableAbilitiesForBonus}
            selectedIds={value.halfElfAbilityBonusAbilityIds}
            disabledMore={value.halfElfAbilityBonusAbilityIds.length >= maxAbilityChoices}
            onToggle={toggleAbilityBonus}
            label={(ability) => tr('abilities', ability.name)}
          />
        </div>
      )}

      {maxSkillChoices > 0 && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.race.skillBonusTitle')}
            <InfoTip concept="skillProficiency" />
          </h4>
          <p className="wizard-step-hint">
            {t('wizard.race.skillBonusHint', { count: maxSkillChoices })}{' '}
            {value.halfElfSkillIds.length >= maxSkillChoices
              ? t('wizard.choice.allChosen')
              : t('wizard.choice.remaining', { remaining: maxSkillChoices - value.halfElfSkillIds.length })}
          </p>
          <ChoiceList
            items={skills}
            selectedIds={value.halfElfSkillIds}
            disabledMore={value.halfElfSkillIds.length >= maxSkillChoices}
            onToggle={toggleBonusSkill}
            label={(skill) => tr('skills', skill.name)}
          />
        </div>
      )}

      {maxLanguageChoices > 0 && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.race.languageBonusTitle')}
            <InfoTip concept="languages" />
          </h4>
          <p className="wizard-step-hint">
            {t('wizard.race.languageBonusHint', { count: maxLanguageChoices })}{' '}
            {value.extraLanguageIds.length >= maxLanguageChoices
              ? t('wizard.choice.allChosen')
              : t('wizard.choice.remaining', { remaining: maxLanguageChoices - value.extraLanguageIds.length })}
          </p>
          <ChoiceList
            items={languages}
            selectedIds={value.extraLanguageIds}
            disabledMore={value.extraLanguageIds.length >= maxLanguageChoices}
            onToggle={toggleLanguage}
            label={(languageOption) => tr('languages', languageOption.name)}
          />
        </div>
      )}

      {race && (
        <div className="card" style={{ marginTop: 30 }}>
          <div className="block-title">{t('wizard.race.summaryTitle')}</div>
          <div className="review-row">
            <span>{t('wizard.race.summarySpeed')}</span>
            <span>{t('wizard.race.summarySpeedValue', { speed })}</span>
          </div>
          <div className="review-row">
            <span>{t('wizard.race.summarySize')}</span>
            <span>{race.size}</span>
          </div>
          <div className="review-row">
            <span>{t('wizard.race.summaryDarkvision')}</span>
            <span>
              {darkvision ? t('wizard.race.summaryDarkvisionValue', { range: darkvision }) : t('wizard.race.summaryDarkvisionNone')}
            </span>
          </div>
          <div className="review-row">
            <span>{t('wizard.review.abilityScoresTitle')}</span>
            <span>
              {combinedAbilityBonuses
                .map((ability) => `+${ability.pivot.bonus_value} ${abilityAbbreviation(ability.name, language)}`)
                .join(', ') || t('wizard.race.noAbilityBonus')}
            </span>
          </div>
          <div className="review-row">
            <span>{t('wizard.race.summaryLanguages')}</span>
            <span>{(race.languages ?? []).map((languageOption) => tr('languages', languageOption.name)).join(', ') || t('wizard.review.noneChosen')}</span>
          </div>
          <div className="review-row">
            <span>{t('wizard.race.summaryTraits')}</span>
            <span>{traits.map((feature) => tr('features', feature.name)).join(', ') || t('wizard.review.noneChosen')}</span>
          </div>
        </div>
      )}
    </section>
  );
}
