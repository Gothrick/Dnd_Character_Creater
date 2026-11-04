// The four Player's Handbook ways to produce a set of base ability scores
// (p.13, "Step 1: Determine Ability Scores") before racial bonuses are
// layered on. The API only ever stores whatever final score the wizard
// sends (see characterRules.js's header comment) — none of this generation
// logic exists server-side, so it has to be exactly right here.

/**
 * The four ways to generate ability scores (PHB p.13).
 *
 * @type {string[]}
 */
export const GENERATION_METHODS = ['point_buy', 'standard_array', 'roll', 'manual'];

// ---------- Standard array (PHB p.13) ----------
/**
 * The PHB standard array of ability scores.
 *
 * @type {number[]}
 */
export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

// Shared by the standard array and by a completed dice roll: both hand the
// player a fixed pool of six numbers to place onto abilities however they
// like. Removes exactly one instance of each already-assigned value from
// `pool`, so a repeated value (two dice-roll totals landing on the same
// number) still leaves one copy available for another ability.
/**
 * Values of a pool not yet assigned to an ability. Each assigned value removes one copy only,
 * so a value present twice in the pool can still be used twice.
 *
 * @param {number[]} pool - The six values to assign.
 * @param {Object<number, number>} scoresByAbilityId - Current assignments, keyed by ability id.
 * @returns {number[]} The values still available.
 */
export function unassignedPoolValues(pool, scoresByAbilityId) {
  const remaining = [...pool];
  Object.values(scoresByAbilityId).forEach((value) => {
    const index = remaining.indexOf(value);
    if (index !== -1) remaining.splice(index, 1);
  });
  return remaining;
}

/**
 * Values of the standard array not yet assigned to an ability.
 *
 * @param {Object<number, number>} scoresByAbilityId - Current assignments, keyed by ability id.
 * @returns {number[]} The values still available.
 */
export function unassignedStandardArrayValues(scoresByAbilityId) {
  return unassignedPoolValues(STANDARD_ARRAY, scoresByAbilityId);
}

// ---------- Point buy (PHB p.13) ----------
/**
 * Points available with the point buy method (PHB p.13).
 *
 * @type {number}
 */
export const POINT_BUY_POOL = 27;
/**
 * Lowest score allowed with point buy.
 *
 * @type {number}
 */
export const POINT_BUY_MIN_SCORE = 8;
/**
 * Highest score allowed with point buy, before racial bonuses.
 *
 * @type {number}
 */
export const POINT_BUY_MAX_SCORE = 15;

const POINT_BUY_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

/**
 * Point cost of a score in the PHB point buy table (8 costs 0, 15 costs 9).
 *
 * @param {number} score - Ability score.
 * @returns {number} Its cost in points (0 if outside the table).
 */
export function pointBuyCost(score) {
  return POINT_BUY_COST[score] ?? 0;
}

/**
 * Points left to spend with the current scores.
 *
 * @param {Object<number, number>} scoresByAbilityId - Current scores, keyed by ability id.
 * @returns {number} The remaining points (negative if over budget).
 */
export function pointBuyRemaining(scoresByAbilityId) {
  const spent = Object.values(scoresByAbilityId).reduce((sum, score) => sum + pointBuyCost(score), 0);
  return POINT_BUY_POOL - spent;
}

/**
 * Whether a score can go up by 1: below the maximum, and enough points left for the extra cost.
 *
 * @param {Object<number, number>} scoresByAbilityId - Current scores, keyed by ability id.
 * @param {number} currentScore - The score to raise.
 * @returns {boolean} True if it can be raised.
 */
export function canIncreasePointBuyScore(scoresByAbilityId, currentScore) {
  if (currentScore >= POINT_BUY_MAX_SCORE) return false;
  const marginalCost = pointBuyCost(currentScore + 1) - pointBuyCost(currentScore);
  return pointBuyRemaining(scoresByAbilityId) >= marginalCost;
}

/**
 * Whether a score can go down by 1 (it must stay at 8 or more).
 *
 * @param {number} currentScore - The score to lower.
 * @returns {boolean} True if it can be lowered.
 */
export function canDecreasePointBuyScore(currentScore) {
  return currentScore > POINT_BUY_MIN_SCORE;
}

// ---------- Manual entry ----------
// PHB p.13: an ability score before racial bonuses or later improvements is
// never below 3 (worst possible 4d6-drop-lowest roll) or above 18 (best).
/**
 * Lowest score allowed with manual entry, before racial bonuses.
 *
 * @type {number}
 */
export const MANUAL_MIN_SCORE = 3;
/**
 * Highest score allowed with manual entry, before racial bonuses.
 *
 * @type {number}
 */
export const MANUAL_MAX_SCORE = 18;

/**
 * Turns typed input into a whole score between 3 and 18. Invalid input gives 3.
 *
 * @param {string|number} value - The typed value.
 * @returns {number} The clamped score.
 */
export function clampManualScore(value) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) return MANUAL_MIN_SCORE;
  return Math.min(MANUAL_MAX_SCORE, Math.max(MANUAL_MIN_SCORE, parsed));
}

// ---------- Dice roll (PHB p.13, "Rolling for Scores") ----------
// Roll 4d6, drop the lowest, six times.
/**
 * Sum of four dice without the lowest one (4d6, drop the lowest).
 *
 * @param {number[]} fourValues - The four die values.
 * @returns {number} The total of the three highest dice.
 */
export function dropLowest(fourValues) {
  const sorted = [...fourValues].sort((a, b) => a - b);
  return sorted.slice(1).reduce((sum, value) => sum + value, 0);
}

/**
 * Normalizes whatever shape @3d-dice/dice-box's roll() resolves with — an
 * array of per-die result objects ({ groupId, value, ... }), or an array of
 * group objects each carrying a `rolls` array of those — into one die-value
 * array per groupId, so it doesn't matter which shape a given version
 * returns.
 * @returns {Map<number, number[]>}
 */
export function groupDiceValuesByGroupId(diceBoxResults) {
  const flatDice = (diceBoxResults ?? []).flatMap((entry) => (Array.isArray(entry.rolls) ? entry.rolls : [entry]));
  const byGroup = new Map();
  flatDice.forEach((die) => {
    const values = byGroup.get(die.groupId) ?? [];
    values.push(die.value);
    byGroup.set(die.groupId, values);
  });
  return byGroup;
}

// Each method starts from a different, PHB-appropriate baseline: point buy
// starts every ability at the 8 floor (0 points spent), manual starts at
// the average human score of 10, and the two pool-based methods (standard
// array, dice roll) start empty since their whole point is deliberately
// assigning a fixed set of numbers to abilities.
/**
 * Starting scores for a method: all 8 for point buy, all 10 for manual, empty for the standard array and dice roll.
 *
 * @param {string} method - The generation method.
 * @param {number[]} abilityIds - Ids of the six abilities.
 * @returns {Object<number, number>} The starting scores, keyed by ability id.
 */
export function defaultScoresForMethod(method, abilityIds) {
  if (method === 'point_buy') {
    return Object.fromEntries(abilityIds.map((id) => [id, POINT_BUY_MIN_SCORE]));
  }
  if (method === 'manual') {
    return Object.fromEntries(abilityIds.map((id) => [id, 10]));
  }
  return {};
}

/**
 * Rolls six ability scores' worth of 4d6-drop-lowest results into an
 * ordered array (one per groupId, 0-5), for a dice-box roll() call made
 * with six { qty: 4, sides: 6 } groups in ability order.
 * @returns {number[]}
 */
export function scoresFromDiceResults(diceBoxResults) {
  const byGroup = groupDiceValuesByGroupId(diceBoxResults);
  return [...byGroup.keys()]
    .sort((a, b) => a - b)
    .map((groupId) => dropLowest(byGroup.get(groupId)));
}
