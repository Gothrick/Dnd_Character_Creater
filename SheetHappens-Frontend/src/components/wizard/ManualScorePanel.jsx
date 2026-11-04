// Manual-entry sub-view of step 3 — free-form number input per ability,
// clamped to the PHB's 3-18 pre-racial-bonus bounds on every change.
import { useLanguage } from '../../context/LanguageContext';
import { clampManualScore, MANUAL_MAX_SCORE, MANUAL_MIN_SCORE } from '../../lib/abilityScoreMethods';
import { abilityModifier, formatModifier } from '../../lib/characterRules';
import DndTooltip from '../character/DndTooltip';

/**
 * "Manual" method: one number input per ability, kept between 3 and 18.
 *
 * @param {object} props
 * @param {object[]} props.abilities - The six abilities.
 * @param {Object<number, number>} props.scoresByAbilityId - Current scores, keyed by ability id.
 * @param {function(Object<number, number>): void} props.onChange - Called with the updated scores.
 * @returns {JSX.Element} The manual entry panel.
 */
export default function ManualScorePanel({ abilities, scoresByAbilityId, onChange }) {
  const { tr } = useLanguage();

  /**
   * Stores a typed score, clamped to the allowed range.
   *
   * @param {number} abilityId - Ability being edited.
   * @param {string} rawValue - Value typed in the input.
   * @returns {void}
   */
  function handleChange(abilityId, rawValue) {
    onChange({ ...scoresByAbilityId, [abilityId]: clampManualScore(rawValue) });
  }

  return (
    <div className="ability-list">
      {abilities.map((ability) => {
        const score = scoresByAbilityId[ability.id] ?? MANUAL_MIN_SCORE;
        const abilityName = tr('abilities', ability.name);
        return (
          <div className="ability-row" key={ability.id}>
            <DndTooltip concept="ability" label={ability.name}>
            <div className="ability-name">
              {abilityName}
              <small>
                {MANUAL_MIN_SCORE}-{MANUAL_MAX_SCORE}
              </small>
            </div>
            </DndTooltip>
            <input
              className="field-input ability-manual-input"
              type="number"
              min={MANUAL_MIN_SCORE}
              max={MANUAL_MAX_SCORE}
              value={score}
              onChange={(event) => handleChange(ability.id, event.target.value)}
              aria-label={abilityName}
            />
            <div className="ability-total">
              <span className="mod">{formatModifier(abilityModifier(score))}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
