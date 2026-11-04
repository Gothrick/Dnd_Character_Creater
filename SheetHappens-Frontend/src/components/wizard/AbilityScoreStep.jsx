// Step 3: assign ability scores. The PHB (p.13) describes four legal ways
// to produce them — this switches between all four, each delegating to its
// own sub-view; only the six final base scores (before racial bonuses) ever
// leave this component.
import { useLanguage } from '../../context/LanguageContext';
import DndTooltip from '../character/DndTooltip';
import InfoTip from '../character/InfoTip';
import { STANDARD_ARRAY } from '../../lib/abilityScoreMethods';
import { abilityAbbreviation } from '../../lib/characterRules';
import DiceRollPanel from './DiceRollPanel';
import ManualScorePanel from './ManualScorePanel';
import PointBuyPanel from './PointBuyPanel';
import ScorePoolAssignmentPanel from './ScorePoolAssignmentPanel';

// `concept` is the DndTooltip entry explaining each method on hover.
const METHOD_KEYS = [
  { id: 'point_buy', key: 'pointBuy', concept: 'pointBuy' },
  { id: 'standard_array', key: 'standardArray', concept: 'standardArray' },
  { id: 'roll', key: 'diceRoll', concept: 'diceRoll' },
  { id: 'manual', key: 'manual', concept: 'manualScores' },
];

/**
 * Wizard step 3: picks one of the four PHB methods for ability scores and shows its panel.
 *
 * @param {object} props
 * @param {object[]} props.abilities - The six abilities from the reference data.
 * @param {object|null} props.race - Selected race, used to show its ability bonuses.
 * @param {string} props.method - Current method: "point_buy", "standard_array", "roll" or "manual".
 * @param {Object<number, number>} props.scoresByAbilityId - Base scores (before racial bonuses), keyed by ability id.
 * @param {number[]|null} props.dicePool - The six rolled totals, or null if the dice haven't been rolled.
 * @param {function(string): void} props.onMethodChange - Called with the newly chosen method.
 * @param {function(Object<number, number>): void} props.onScoresChange - Called with the updated scores.
 * @param {function(number[]): void} props.onDiceRolled - Called with the six totals after the roll.
 * @returns {JSX.Element} The ability score step.
 */
export default function AbilityScoreStep({
  abilities,
  race,
  method,
  scoresByAbilityId,
  dicePool,
  onMethodChange,
  onScoresChange,
  onDiceRolled,
}) {
  const { language, t, tr } = useLanguage();
  const methods = METHOD_KEYS.map(({ id, key, concept }) => ({ id, concept, label: t(`wizard.abilityScore.methods.${key}`) }));

  return (
    <section className="wizard-step">
      <h3 className="wizard-step-title">
        {t('wizard.abilityScore.title')}
        <InfoTip concept="abilityScores" />
      </h3>
      <p className="wizard-step-hint">{t('wizard.abilityScore.hint')}</p>

      <div className="method-switcher" role="tablist" aria-label={t('wizard.abilityScore.methodTablistLabel')}>
        {methods.map((option) => (
          <DndTooltip concept={option.concept} key={option.id}>
            <button
              type="button"
              role="tab"
              aria-selected={method === option.id}
              className={`method-switcher-tab ${method === option.id ? 'active' : ''}`}
              onClick={() => onMethodChange(option.id)}
            >
              {option.label}
            </button>
          </DndTooltip>
        ))}
      </div>

      {race && race.ability_bonuses.length > 0 && (
        <p className="wizard-hint">
          {t('wizard.abilityScore.raceBonus', {
            name: tr('races', race.name),
            bonuses: race.ability_bonuses
              .map((ability) => `+${ability.pivot.bonus_value} ${abilityAbbreviation(ability.name, language)}`)
              .join(', '),
          })}
        </p>
      )}

      {method === 'point_buy' && (
        <PointBuyPanel abilities={abilities} scoresByAbilityId={scoresByAbilityId} onChange={onScoresChange} />
      )}

      {method === 'manual' && (
        <ManualScorePanel abilities={abilities} scoresByAbilityId={scoresByAbilityId} onChange={onScoresChange} />
      )}

      {method === 'standard_array' && (
        <ScorePoolAssignmentPanel
          abilities={abilities}
          pool={STANDARD_ARRAY}
          scoresByAbilityId={scoresByAbilityId}
          onChange={onScoresChange}
        />
      )}

      {method === 'roll' && (
        <DiceRollPanel hasRolled={dicePool !== null} onRolled={onDiceRolled}>
          <ScorePoolAssignmentPanel
            abilities={abilities}
            pool={dicePool ?? []}
            scoresByAbilityId={scoresByAbilityId}
            onChange={onScoresChange}
          />
        </DiceRollPanel>
      )}
    </section>
  );
}
