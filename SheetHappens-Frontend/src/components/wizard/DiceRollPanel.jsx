// Physical, 4d6-drop-lowest dice roll for step 3's "Dice roll" method.
// Uses @3d-dice/dice-box (Babylon.js + Ammo physics) so the dice actually
// tumble and settle instead of a canned CSS animation — see the six
// { qty: 4, sides: 6 } groups below, one per ability, rolled together in a
// single physical throw.
//
// @3d-dice/dice-box is a sizeable dependency (a full 3D physics engine), so
// it's dynamically imported here rather than at the top of the module —
// nobody who picks point buy, the standard array, or manual entry ever
// pays for it.
import { useEffect, useId, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { scoresFromDiceResults } from '../../lib/abilityScoreMethods';

const ROLL_GROUPS = Array.from({ length: 6 }, () => ({ qty: 4, sides: 6 }));

/**
 * 3D dice roll (4d6, drop the lowest, six times) for the "Dice roll" method. Only one roll is allowed.
 *
 * @param {object} props
 * @param {boolean} props.hasRolled - True once the dice were rolled; disables the button and shows the children.
 * @param {function(number[]): void} props.onRolled - Called with the six ability score totals.
 * @param {React.ReactNode} props.children - Content shown after the roll (the score assignment panel).
 * @returns {JSX.Element} The dice roll panel.
 */
export default function DiceRollPanel({ hasRolled, onRolled, children }) {
  const { t } = useLanguage();
  // DiceBox is handed a CSS selector, and a colon (useId's default format,
  // e.g. ":r0:") isn't a legal bare id for querySelector.
  const containerId = useId().replace(/:/g, '');
  const diceBoxRef = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | loading | rolling | done | error
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(
    () => () => {
      diceBoxRef.current?.clear?.();
    },
    [],
  );

  /**
   * Loads and initialises the dice engine on first use, then reuses it.
   *
   * @returns {Promise<object>} The ready DiceBox instance.
   */
  async function ensureDiceBox() {
    if (diceBoxRef.current) return diceBoxRef.current;
    const { default: DiceBox } = await import('@3d-dice/dice-box');
    const box = new DiceBox(`#${containerId}`, { assetPath: '/assets/' });
    await box.init();
    diceBoxRef.current = box;
    return box;
  }

  /**
   * Throws the dice once and reports the six totals. Shows an error message if the engine fails.
   *
   * @returns {Promise<void>}
   */
  async function roll() {
    // The PHB procedure is one throw per character — no rerolls.
    if (hasRolled) return;
    setStatus('loading');
    setErrorMessage(null);
    try {
      const box = await ensureDiceBox();
      setStatus('rolling');
      box.clear();
      const results = await box.roll(ROLL_GROUPS);
      onRolled(scoresFromDiceResults(results));
      setStatus('done');
    } catch {
      setStatus('error');
      setErrorMessage(t('wizard.diceRoll.error'));
    }
  }

  const rolling = status === 'loading' || status === 'rolling';

  return (
    <div className="dice-roll-panel">
      <div id={containerId} className="dice-roll-stage" aria-hidden="true" />
      <div className="dice-roll-controls">
        <button type="button" className="btn btn-primary" onClick={roll} disabled={rolling || hasRolled}>
          {status === 'rolling'
            ? t('wizard.diceRoll.rolling')
            : status === 'loading'
              ? t('wizard.diceRoll.loading')
              : t('wizard.diceRoll.roll')}
        </button>
        <span className="wizard-hint">{t('wizard.diceRoll.hint')}</span>
      </div>
      {errorMessage && (
        <p className="field-error" role="alert">
          {errorMessage}
        </p>
      )}
      {hasRolled && children}
    </div>
  );
}
