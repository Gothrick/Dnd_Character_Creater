// Background choice — grid pattern ported from SpeciesStep/ClassStep, plus
// the background's own sub-choices: one tool from an is_choice grant's
// category, and `extra_language_choice_count` extra languages. These
// language picks are additive to (never overwrite) any race-step language
// picks — RaceStep and BackgroundStep each own their own `extraLanguageIds`/
// `languageIds` array; merging them into one submission payload is the
// orchestrator's job, not this component's.
//
// Judgment call: personality traits/ideals/bonds/flaws are free text tied to
// the background choice in the PHB, so they live on this step's `value`
// rather than on a separate details step (DetailsStep only covers
// name/alignment/appearance).
import { useLanguage } from '../../context/LanguageContext';
import DndTooltip from '../character/DndTooltip';
import InfoTip from '../character/InfoTip';
import { featureSections } from '../../lib/featureSections';
import { sigilFor } from '../../lib/characterRules';

/**
 * Empty value of the background step: chosen background, tool, extra languages and the personality text fields.
 *
 * @type {{backgroundId: ?number, toolId: ?number, languageIds: number[], personalityTraits: string, ideals: string, bonds: string, flaws: string}}
 */
export const BACKGROUND_STEP_DEFAULT_VALUE = {
  backgroundId: null,
  toolId: null,
  languageIds: [],
  personalityTraits: '',
  ideals: '',
  bonds: '',
  flaws: '',
};

/**
 * Wizard step for the background: the background itself, its tool and language choices,
 * and the personality traits, ideals, bonds and flaws.
 *
 * @param {object} props
 * @param {object[]} props.backgrounds - Backgrounds from the reference data.
 * @param {object[]} [props.tools] - All tools, filtered here by the background's tool choice category.
 * @param {object[]} [props.languages] - All languages, for the extra language picks.
 * @param {object} props.value - Current step value (see BACKGROUND_STEP_DEFAULT_VALUE).
 * @param {function(object): void} props.onChange - Called with the updated value.
 * @returns {JSX.Element} The background step.
 */
export default function BackgroundStep({ backgrounds, tools = [], languages = [], value, onChange }) {
  const { t, tr } = useLanguage();

  const background = backgrounds.find((candidate) => candidate.id === value.backgroundId) ?? null;

  // What a background grants, shown in its card's hover (one titled
  // sub-section each) rather than in a summary card under the grid.
  /**
   * Builds the tooltip sections of a background card: skills, tools and feature.
   *
   * @param {object} candidate - The background shown on the card.
   * @returns {Array<{title: string, text: string}>} The sections to display.
   */
  function backgroundSections(candidate) {
    const sections = [
      { title: t('wizard.background.skillsLabel'), text: candidate.skills.map((skill) => tr('skills', skill.name)).join(', ') },
    ];
    if ((candidate.tools ?? []).length > 0) {
      sections.push({ title: t('wizard.background.toolsLabel'), text: candidate.tools.map((tool) => tr('tools', tool.name)).join(', ') });
    }
    return [
      ...sections,
      ...featureSections([{ name: candidate.feature_name, description: candidate.feature_description }], tr),
    ];
  }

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
   * Selects a background, resetting its tool and language picks but keeping the free-text fields.
   *
   * @param {number} backgroundId - Id of the chosen background.
   * @returns {void}
   */
  function selectBackground(backgroundId) {
    // A different background invalidates the previous one's tool/language
    // picks (different category, different count) — the free-text fields
    // are the player's own words, unrelated to which background is active,
    // so they carry over instead of being wiped.
    onChange({
      ...BACKGROUND_STEP_DEFAULT_VALUE,
      backgroundId,
      personalityTraits: value.personalityTraits,
      ideals: value.ideals,
      bonds: value.bonds,
      flaws: value.flaws,
    });
  }

  // background.tools is fixed grants only (listed in the card's hover): no
  // per-character choice is encoded there — a belongsToMany join can't
  // represent a "not yet chosen" placeholder row. The "choose one tool of
  // category X" slot is background.tool_choice_category instead; matching
  // tools to choose from come from the full `tools` reference list,
  // filtered by it.
  const choiceCategory = background?.tool_choice_category ?? null;
  const toolChoices = choiceCategory ? tools.filter((tool) => tool.category === choiceCategory) : [];

  const maxLanguageChoices = background?.extra_language_choice_count ?? 0;

  /**
   * Adds or removes an extra language, up to the background's limit.
   *
   * @param {number} languageId - Language to toggle.
   * @returns {void}
   */
  function toggleLanguage(languageId) {
    const current = value.languageIds;
    if (current.includes(languageId)) {
      update({ languageIds: current.filter((id) => id !== languageId) });
    } else if (current.length < maxLanguageChoices) {
      update({ languageIds: [...current, languageId] });
    }
  }

  return (
    <section className="wizard-step">
      <h3 className="wizard-step-title">
        {t('wizard.background.title')}
        <InfoTip concept="background" />
      </h3>
      <p className="wizard-step-hint">{t('wizard.background.hint')}</p>

      <div className="option-grid">
        {backgrounds.map((candidate) => {
          const selected = candidate.id === value.backgroundId;
          return (
            <DndTooltip concept="background" key={candidate.id} sections={backgroundSections(candidate)}>
              <button
                type="button"
                className={`option-card ${selected ? 'selected' : ''}`}
                onClick={() => selectBackground(candidate.id)}
                aria-pressed={selected}
              >
                <div className="option-card-art" />
                <div className="option-card-body">
                  <div className="option-top">
                    <div className="sigil">{sigilFor(candidate.name)}</div>
                    <div className="option-name">{tr('backgrounds', candidate.name)}</div>
                  </div>
                  <div className="option-tags">
                    {candidate.skills.map((skill) => (
                      <span className="pill" key={skill.id}>
                        {tr('skills', skill.name)}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            </DndTooltip>
          );
        })}
      </div>

      {choiceCategory && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.background.toolsLabel')}
            <InfoTip concept="toolProficiency" />
          </h4>
          <p className="wizard-step-hint">
            {t('wizard.background.toolChoiceHint', { category: tr('toolCategories', choiceCategory) })}
          </p>
          <div className="skill-check-list">
            {toolChoices.map((tool) => {
              const checked = tool.id === value.toolId;
              return (
                <button
                  type="button"
                  key={tool.id}
                  className={`skill-check ${checked ? 'checked' : ''}`}
                  onClick={() => update({ toolId: tool.id })}
                  aria-pressed={checked}
                >
                  <span className="box">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </span>
                  <span className="name">{tr('tools', tool.name)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {maxLanguageChoices > 0 && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.background.languageChoiceTitle')}
            <InfoTip concept="languages" />
          </h4>
          <p className="wizard-step-hint">
            {t('wizard.background.languageChoiceHint', { count: maxLanguageChoices })}{' '}
            {value.languageIds.length >= maxLanguageChoices
              ? t('wizard.choice.allChosen')
              : t('wizard.choice.remaining', { remaining: maxLanguageChoices - value.languageIds.length })}
          </p>
          <div className="skill-check-list">
            {languages.map((languageOption) => {
              const checked = value.languageIds.includes(languageOption.id);
              const disabled = !checked && value.languageIds.length >= maxLanguageChoices;
              return (
                <button
                  type="button"
                  key={languageOption.id}
                  className={`skill-check ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}`}
                  onClick={() => !disabled && toggleLanguage(languageOption.id)}
                  disabled={disabled}
                  aria-pressed={checked}
                >
                  <span className="box">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  </span>
                  <span className="name">{tr('languages', languageOption.name)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="wizard-substep">
        <h4 className="wizard-substep-title">
          {t('wizard.background.detailsTitle')}
          <InfoTip concept="personality" />
        </h4>
        <div className="field">
          <label htmlFor="background-personality-traits">{t('wizard.background.personalityTraitsLabel')}</label>
          <textarea
            id="background-personality-traits"
            className="field-input"
            rows={2}
            value={value.personalityTraits}
            onChange={(event) => update({ personalityTraits: event.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="background-ideals">{t('wizard.background.idealsLabel')}</label>
          <textarea
            id="background-ideals"
            className="field-input"
            rows={2}
            value={value.ideals}
            onChange={(event) => update({ ideals: event.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="background-bonds">{t('wizard.background.bondsLabel')}</label>
          <textarea
            id="background-bonds"
            className="field-input"
            rows={2}
            value={value.bonds}
            onChange={(event) => update({ bonds: event.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="background-flaws">{t('wizard.background.flawsLabel')}</label>
          <textarea
            id="background-flaws"
            className="field-input"
            rows={2}
            value={value.flaws}
            onChange={(event) => update({ flaws: event.target.value })}
          />
        </div>
      </div>
    </section>
  );
}
