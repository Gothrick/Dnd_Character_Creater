// Point-buy sub-view of step 3 — ported from .ability-list / .stepper-ctrl
// in the mock-up, driven by the real PHB cost table in
// src/lib/abilityScoreMethods.js instead of the mock-up's inline copy.
import { useLanguage } from '../../context/LanguageContext';
import {
  canDecreasePointBuyScore,
  canIncreasePointBuyScore,
  POINT_BUY_MIN_SCORE,
  pointBuyRemaining,
} from '../../lib/abilityScoreMethods';
import { abilityModifier, formatModifier } from '../../lib/characterRules';
import DndTooltip from '../character/DndTooltip';

/**
 * "Point buy" method: +/- buttons per ability, limited by the 27-point budget.
 *
 * @param {object} props
 * @param {object[]} props.abilities - The six abilities.
 * @param {Object<number, number>} props.scoresByAbilityId - Current scores, keyed by ability id.
 * @param {function(Object<number, number>): void} props.onChange - Called with the updated scores.
 * @returns {JSX.Element} The point buy panel.
 */
export default function PointBuyPanel({ abilities, scoresByAbilityId, onChange }) {
  const { t, tr } = useLanguage();
  const remaining = pointBuyRemaining(scoresByAbilityId);

  /**
   * Raises or lowers one ability score.
   *
   * @param {number} abilityId - Ability to change.
   * @param {number} delta - +1 or -1.
   * @returns {void}
   */
  function adjust(abilityId, delta) {
    const nextScore = (scoresByAbilityId[abilityId] ?? POINT_BUY_MIN_SCORE) + delta;
    onChange({ ...scoresByAbilityId, [abilityId]: nextScore });
  }

  return (
    <div>
      <div className="points-banner">
        <div>
          <div className="lbl">{t('wizard.pointBuy.pointsRemaining')}</div>
          <b>{remaining}</b>
        </div>
      </div>
      <div className="ability-list">
        {abilities.map((ability) => {
          const score = scoresByAbilityId[ability.id] ?? POINT_BUY_MIN_SCORE;
          const abilityName = tr('abilities', ability.name);
          return (
            <div className="ability-row" key={ability.id}>
              <DndTooltip concept="ability" label={ability.name}>
              <div className="ability-name">{abilityName}</div>
              </DndTooltip>
              <div className="stepper-ctrl">
                <button
                  type="button"
                  onClick={() => adjust(ability.id, -1)}
                  disabled={!canDecreasePointBuyScore(score)}
                  aria-label={t('wizard.pointBuy.decrease', { ability: abilityName })}
                >
                  −
                </button>
                <span className="val">{score}</span>
                <button
                  type="button"
                  onClick={() => adjust(ability.id, 1)}
                  disabled={!canIncreasePointBuyScore(scoresByAbilityId, score)}
                  aria-label={t('wizard.pointBuy.increase', { ability: abilityName })}
                >
                  +
                </button>
              </div>
              <div className="ability-total">
                <span className="mod">{formatModifier(abilityModifier(score))}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
