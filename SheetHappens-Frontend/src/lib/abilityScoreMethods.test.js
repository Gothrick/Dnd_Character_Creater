// Expected values below are computed by hand from the Player's Handbook
// (p.13: point-buy cost table, standard array, 4d6-drop-lowest rolling).
import { describe, expect, it } from 'vitest';
import {
  MANUAL_MAX_SCORE,
  MANUAL_MIN_SCORE,
  POINT_BUY_POOL,
  STANDARD_ARRAY,
  canDecreasePointBuyScore,
  canIncreasePointBuyScore,
  clampManualScore,
  defaultScoresForMethod,
  dropLowest,
  groupDiceValuesByGroupId,
  pointBuyCost,
  pointBuyRemaining,
  scoresFromDiceResults,
  unassignedPoolValues,
  unassignedStandardArrayValues,
} from './abilityScoreMethods';

describe('unassignedStandardArrayValues', () => {
  it('returns the full array when nothing is assigned yet', () => {
    expect(unassignedStandardArrayValues({})).toEqual(STANDARD_ARRAY);
  });

  it('removes exactly one instance of each assigned value', () => {
    expect(unassignedStandardArrayValues({ str: 15, dex: 8 })).toEqual([14, 13, 12, 10]);
  });
});

describe('unassignedPoolValues', () => {
  it('removes only one instance of a value that repeats in the pool', () => {
    expect(unassignedPoolValues([15, 15, 12], { str: 15 })).toEqual([15, 12]);
  });
});

describe('pointBuyCost', () => {
  it.each([
    [8, 0],
    [9, 1],
    [10, 2],
    [11, 3],
    [12, 4],
    [13, 5],
    [14, 7],
    [15, 9],
  ])('costs %i points to reach a score of %i', (score, expectedCost) => {
    expect(pointBuyCost(score)).toBe(expectedCost);
  });
});

describe('pointBuyRemaining', () => {
  it('is the full pool when every ability sits at the 8 floor', () => {
    expect(pointBuyRemaining({ str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 })).toBe(POINT_BUY_POOL);
  });

  it('subtracts each ability score its PHB cost', () => {
    // Two 15s (9 each) + four 8s (0 each) = 18 spent out of 27.
    expect(pointBuyRemaining({ str: 15, dex: 15, con: 8, int: 8, wis: 8, cha: 8 })).toBe(9);
  });
});

describe('canIncreasePointBuyScore', () => {
  it('is false once a score is already at the 15 cap', () => {
    expect(canIncreasePointBuyScore({ str: 15 }, 15)).toBe(false);
  });

  it('is true when enough points remain for the next step (13 -> 14 costs 2)', () => {
    expect(canIncreasePointBuyScore({ str: 13, dex: 8, con: 8, int: 8, wis: 8, cha: 8 }, 13)).toBe(true);
  });

  it('is false when the next step costs more than what remains', () => {
    // 15,15,15,8,8,8 spends 27 (all of it); the 4th ability (8) can't move to 9.
    expect(canIncreasePointBuyScore({ str: 15, dex: 15, con: 15, int: 8, wis: 8, cha: 8 }, 8)).toBe(false);
  });
});

describe('canDecreasePointBuyScore', () => {
  it('is false at the 8 floor and true above it', () => {
    expect(canDecreasePointBuyScore(8)).toBe(false);
    expect(canDecreasePointBuyScore(9)).toBe(true);
  });
});

describe('clampManualScore', () => {
  it('clamps to the 3-18 PHB bounds', () => {
    expect(clampManualScore('1')).toBe(MANUAL_MIN_SCORE);
    expect(clampManualScore('25')).toBe(MANUAL_MAX_SCORE);
    expect(clampManualScore('12')).toBe(12);
  });

  it('falls back to the minimum for a non-numeric value', () => {
    expect(clampManualScore('abc')).toBe(MANUAL_MIN_SCORE);
  });
});

describe('defaultScoresForMethod', () => {
  const abilityIds = [1, 2, 3];

  it('starts point buy with every ability at the 8 floor', () => {
    expect(defaultScoresForMethod('point_buy', abilityIds)).toEqual({ 1: 8, 2: 8, 3: 8 });
  });

  it('starts manual entry with every ability at 10', () => {
    expect(defaultScoresForMethod('manual', abilityIds)).toEqual({ 1: 10, 2: 10, 3: 10 });
  });

  it('starts the pool-based methods empty, pending assignment', () => {
    expect(defaultScoresForMethod('standard_array', abilityIds)).toEqual({});
    expect(defaultScoresForMethod('roll', abilityIds)).toEqual({});
  });
});

describe('dropLowest', () => {
  it('sums the highest three of four rolled dice', () => {
    expect(dropLowest([6, 6, 6, 1])).toBe(18);
    expect(dropLowest([1, 2, 3, 4])).toBe(9);
  });

  it('only drops one die even when the lowest value repeats', () => {
    expect(dropLowest([2, 2, 5, 6])).toBe(13);
  });
});

describe('groupDiceValuesByGroupId', () => {
  it('groups a flat array of per-die results by groupId', () => {
    const dice = [
      { groupId: 0, value: 3 },
      { groupId: 0, value: 4 },
      { groupId: 1, value: 5 },
    ];
    const grouped = groupDiceValuesByGroupId(dice);
    expect(grouped.get(0)).toEqual([3, 4]);
    expect(grouped.get(1)).toEqual([5]);
  });

  it('also handles nested group objects carrying a `rolls` array', () => {
    const groups = [
      { groupId: 0, rolls: [{ groupId: 0, value: 1 }, { groupId: 0, value: 2 }] },
    ];
    expect(groupDiceValuesByGroupId(groups).get(0)).toEqual([1, 2]);
  });
});

describe('scoresFromDiceResults', () => {
  it('drops the lowest die of each of the six 4d6 groups, in groupId order', () => {
    const makeGroup = (groupId, values) => values.map((value) => ({ groupId, value }));
    const dice = [
      ...makeGroup(0, [6, 6, 6, 1]), // 18
      ...makeGroup(1, [1, 2, 3, 4]), // 9
      ...makeGroup(2, [5, 5, 5, 5]), // 15
      ...makeGroup(3, [3, 3, 3, 3]), // 9
      ...makeGroup(4, [4, 4, 4, 1]), // 12
      ...makeGroup(5, [2, 2, 2, 2]), // 6
    ];

    expect(scoresFromDiceResults(dice)).toEqual([18, 9, 15, 9, 12, 6]);
  });
});
