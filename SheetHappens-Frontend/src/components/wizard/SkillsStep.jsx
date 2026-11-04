// Step 5: skills & proficiencies. Race (Half-Elf's free skill choice) and
// background (its tool/language grants) choices are made earlier, in
// RaceStep/BackgroundStep — this step owns only what's left: the class's
// own skill picks, resolving a background skill that duplicates one already
// granted by race/class, and (Rogue only) Expertise.
import { useLanguage } from '../../context/LanguageContext';
import InfoTip from '../character/InfoTip';
import { splitBackgroundSkills } from '../../lib/characterRules';
import DndTooltip from '../character/DndTooltip';

/**
 * Empty value of the skills step.
 *
 * @type {{classSkillIds: number[], backgroundSubstitutes: Object<number, number>, expertiseSkillIds: number[], expertiseToolId: ?number}}
 */
export const SKILLS_STEP_DEFAULT_VALUE = {
  classSkillIds: [],
  backgroundSubstitutes: {},
  expertiseSkillIds: [],
  expertiseToolId: null,
};

/**
 * List of toggle buttons for skills, each with a skill tooltip.
 *
 * @param {object} props
 * @param {object[]} props.items - Skills to show.
 * @param {number[]} props.selectedIds - Ids of the selected skills.
 * @param {boolean} props.disabledMore - True when the limit is reached, so unselected items are disabled.
 * @param {function(number): void} props.onToggle - Called with the id of the clicked skill.
 * @param {function(object): string} props.label - Returns the display name of a skill.
 * @param {string} [props.proficiencyHint] - Extra tooltip text shown on selected skills.
 * @returns {JSX.Element} The check list.
 */
function CheckList({ items, selectedIds, disabledMore, onToggle, label, proficiencyHint }) {
  return (
    <div className="skill-check-list">
      {items.map((item) => {
        const checked = selectedIds.includes(item.id);
        const disabled = !checked && disabledMore;
        return (
          <DndTooltip concept="skill" key={item.id} label={label(item)} detailKey={item.name} extra={checked ? proficiencyHint : null}>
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
          </DndTooltip>
        );
      })}
    </div>
  );
}

/**
 * Wizard step for skills: the class's skill picks, a replacement for any background skill
 * already granted elsewhere, and Expertise for classes that have it (Rogue).
 *
 * @param {object} props
 * @param {object|null} props.classInfo - Selected class.
 * @param {object|null} props.background - Selected background.
 * @param {object[]} props.allSkills - Every skill, for the replacement choices.
 * @param {object[]} [props.tools] - All tools, used to find Thieves' Tools for Expertise.
 * @param {number[]} [props.raceSkillIds] - Skills already granted by the race.
 * @param {object} props.value - Current step value (see SKILLS_STEP_DEFAULT_VALUE).
 * @param {function(object): void} props.onChange - Called with the updated value.
 * @returns {JSX.Element} The skills step.
 */
export default function SkillsStep({
  classInfo,
  background,
  allSkills,
  tools = [],
  raceSkillIds = [],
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

  const maxClassSkills = classInfo?.skill_choice_count ?? 0;
  const classSkillPool = classInfo?.skills ?? [];

  /**
   * Adds or removes a class skill, up to the class's number of choices.
   *
   * @param {number} skillId - Skill to toggle.
   * @returns {void}
   */
  function toggleClassSkill(skillId) {
    const current = value.classSkillIds;
    if (current.includes(skillId)) {
      update({ classSkillIds: current.filter((id) => id !== skillId) });
    } else if (current.length < maxClassSkills) {
      update({ classSkillIds: [...current, skillId] });
    }
  }

  const alreadyGranted = [...raceSkillIds, ...value.classSkillIds];
  const backgroundSkills = background?.skills ?? [];
  const { kept, duplicated } = splitBackgroundSkills(backgroundSkills, alreadyGranted);
  const usedSkillIds = new Set([
    ...alreadyGranted,
    ...kept.map((skill) => skill.id),
    ...Object.values(value.backgroundSubstitutes),
  ]);
  const substituteChoices = allSkills.filter((skill) => !usedSkillIds.has(skill.id));

  /**
   * Picks the skill that replaces a duplicated background skill.
   *
   * @param {number} originalSkillId - The duplicated background skill.
   * @param {number} substituteId - The chosen replacement skill.
   * @returns {void}
   */
  function selectSubstitute(originalSkillId, substituteId) {
    update({ backgroundSubstitutes: { ...value.backgroundSubstitutes, [originalSkillId]: substituteId } });
  }

  const finalProficientSkillIds = [
    ...raceSkillIds,
    ...value.classSkillIds,
    ...kept.map((skill) => skill.id),
    ...Object.values(value.backgroundSubstitutes),
  ];
  const hasExpertise = Boolean(classInfo?.has_expertise_choice);
  const expertiseChoiceCount = classInfo?.expertise_choice_count ?? 0;
  const thievesTools = tools.find((tool) => tool.name === "Thieves' Tools") ?? null;
  const expertiseTotal = value.expertiseSkillIds.length + (value.expertiseToolId !== null ? 1 : 0);

  /**
   * Adds or removes Expertise on a skill, up to the class's number of Expertise choices.
   *
   * @param {number} skillId - Skill to toggle.
   * @returns {void}
   */
  function toggleExpertiseSkill(skillId) {
    const current = value.expertiseSkillIds;
    if (current.includes(skillId)) {
      update({ expertiseSkillIds: current.filter((id) => id !== skillId) });
    } else if (expertiseTotal < expertiseChoiceCount) {
      update({ expertiseSkillIds: [...current, skillId] });
    }
  }

  /**
   * Adds or removes Expertise on Thieves' Tools, which counts toward the same limit as skills.
   *
   * @returns {void}
   */
  function toggleExpertiseTool() {
    if (value.expertiseToolId !== null) {
      update({ expertiseToolId: null });
    } else if (thievesTools && expertiseTotal < expertiseChoiceCount) {
      update({ expertiseToolId: thievesTools.id });
    }
  }

  return (
    <section className="wizard-step">
      <h3 className="wizard-step-title">
        {t('wizard.skills.title')}
        <InfoTip concept="skillProficiency" />
      </h3>
      <p className="wizard-step-hint">{t('wizard.skills.hint')}</p>

      {raceSkillIds.length > 0 && (
        <div className="card">
          <div className="block-title">{t('wizard.skills.raceGrantedTitle')}</div>
          <div className="option-tags">
            {raceSkillIds.map((skillId) => {
              const skill = allSkills.find((candidate) => candidate.id === skillId);
              return skill ? (
                <span className="pill" key={skillId}>
                  {tr('skills', skill.name)}
                </span>
              ) : null;
            })}
          </div>
        </div>
      )}

      <div className="wizard-substep">
        <h4 className="wizard-substep-title">
          {t('wizard.skills.classSkillsTitle')}
          <InfoTip concept="skillProficiency" />
        </h4>
        <p className="wizard-step-hint">
          {t('wizard.skills.classSkillsHint', { count: maxClassSkills, className: tr('classes', classInfo?.name ?? '') })}{' '}
          {value.classSkillIds.length >= maxClassSkills
            ? t('wizard.choice.allChosen')
            : t('wizard.choice.remaining', { remaining: maxClassSkills - value.classSkillIds.length })}
        </p>
        <CheckList
          items={classSkillPool}
          selectedIds={value.classSkillIds}
          disabledMore={value.classSkillIds.length >= maxClassSkills}
          onToggle={toggleClassSkill}
          label={(skill) => tr('skills', skill.name)}
          proficiencyHint={t('characterSheet.proficiencyHint')}
        />
      </div>

      {kept.length > 0 && (
        <div className="card" style={{ marginTop: 30 }}>
          <div className="block-title">{t('wizard.skills.backgroundGrantedTitle')}</div>
          <div className="option-tags">
            {kept.map((skill) => (
              <span className="pill" key={skill.id}>
                {tr('skills', skill.name)}
              </span>
            ))}
          </div>
        </div>
      )}

      {duplicated.map((skill) => (
        <div className="wizard-substep" key={skill.id}>
          <h4 className="wizard-substep-title">
            {t('wizard.skills.duplicateTitle', { skillName: tr('skills', skill.name) })}
          </h4>
          <p className="wizard-step-hint">{t('wizard.skills.duplicateHint')}</p>
          <CheckList
            items={substituteChoices}
            selectedIds={value.backgroundSubstitutes[skill.id] !== undefined ? [value.backgroundSubstitutes[skill.id]] : []}
            disabledMore={value.backgroundSubstitutes[skill.id] !== undefined}
            onToggle={(substituteId) => selectSubstitute(skill.id, substituteId)}
            label={(candidate) => tr('skills', candidate.name)}
          />
        </div>
      ))}

      {hasExpertise && (
        <div className="wizard-substep">
          <h4 className="wizard-substep-title">
            {t('wizard.skills.expertiseTitle')}
            <InfoTip concept="expertise" />
          </h4>
          <p className="wizard-step-hint">
            {t('wizard.skills.expertiseHint', { count: expertiseChoiceCount })}{' '}
            {expertiseTotal >= expertiseChoiceCount
              ? t('wizard.choice.allChosen')
              : t('wizard.choice.remaining', { remaining: expertiseChoiceCount - expertiseTotal })}
          </p>
          <CheckList
            items={allSkills.filter((skill) => finalProficientSkillIds.includes(skill.id))}
            selectedIds={value.expertiseSkillIds}
            disabledMore={expertiseTotal >= expertiseChoiceCount}
            onToggle={toggleExpertiseSkill}
            label={(skill) => tr('skills', skill.name)}
          />
          {thievesTools && (
            <button
              type="button"
              className={`skill-check ${value.expertiseToolId !== null ? 'checked' : ''} ${expertiseTotal >= expertiseChoiceCount && value.expertiseToolId === null ? 'disabled' : ''}`}
              onClick={toggleExpertiseTool}
              disabled={expertiseTotal >= expertiseChoiceCount && value.expertiseToolId === null}
              aria-pressed={value.expertiseToolId !== null}
            >
              <span className="box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </span>
              <span className="name">{tr('tools', thievesTools.name)}</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
