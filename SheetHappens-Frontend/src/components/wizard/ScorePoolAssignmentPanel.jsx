// Shared by the standard-array and dice-roll sub-views of step 3: both hand
// the player a fixed pool of six numbers (the PHB standard array, or six
// 4d6-drop-lowest totals) to assign to abilities however they like, via one
// dropdown per ability.
import { useLanguage } from '../../context/LanguageContext';
import { unassignedPoolValues } from '../../lib/abilityScoreMethods';
import { abilityModifier, formatModifier } from '../../lib/characterRules';

/**
 * Assigns a fixed pool of six values (standard array or dice totals) to the abilities, one dropdown each.
 * Each value can only be used once.
 *
 * @param {object} props
 * @param {object[]} props.abilities - The six abilities.
 * @param {number[]} props.pool - The values to assign.
 * @param {Object<number, number>} props.scoresByAbilityId - Current assignments, keyed by ability id.
 * @param {function(Object<number, number>): void} props.onChange - Called with the updated assignments.
 * @returns {JSX.Element} The assignment panel.
 */
export default function ScorePoolAssignmentPanel({ abilities, pool, scoresByAbilityId, onChange }) {
  const { t, tr } = useLanguage();

  /**
   * Assigns a value to an ability, or clears it when the empty option is picked.
   *
   * @param {number} abilityId - Ability being assigned.
   * @param {string} rawValue - Selected option value ("" to clear).
   * @returns {void}
   */
  function assign(abilityId, rawValue) {
    const next = { ...scoresByAbilityId };
    if (rawValue === '') {
      delete next[abilityId];
    } else {
      next[abilityId] = Number(rawValue);
    }
    onChange(next);
  }

  return (
    <div className="ability-list">
      {abilities.map((ability) => {
        const assignedValue = scoresByAbilityId[ability.id];
        const availableValues = unassignedPoolValues(pool, scoresByAbilityId);
        const options = assignedValue === undefined ? availableValues : [assignedValue, ...availableValues];

        const abilityName = tr('abilities', ability.name);
        return (
          <div className="ability-row" key={ability.id}>
            <div className="ability-name">{abilityName}</div>
            <select
              className="field-input"
              value={assignedValue ?? ''}
              onChange={(event) => assign(ability.id, event.target.value)}
              aria-label={abilityName}
            >
              <option value="">{t('wizard.scorePool.choosePlaceholder')}</option>
              {options.map((value, index) => (
                // Index is part of the key because a pool can repeat values
                // (two equal dice-roll totals), so the raw value alone
                // wouldn't be unique.
                <option value={value} key={`${value}-${index}`}>
                  {value}
                </option>
              ))}
            </select>
            <div className="ability-total">
              <span className="mod">{assignedValue !== undefined ? formatModifier(abilityModifier(assignedValue)) : '—'}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
