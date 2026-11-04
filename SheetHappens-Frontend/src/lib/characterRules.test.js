// Expected values below are computed by hand from the Player's Handbook
// (ability score table p.13, proficiency bonus p.15, AC p.14), never by
// calling the function under test and pasting its output.
import { describe, expect, it } from 'vitest';
import {
  abilityAbbreviation,
  abilityModifier,
  applyRacialBonuses,
  armorClass,
  breathWeaponSaveDc,
  formatModifier,
  hitDieFaces,
  initialsOf,
  maxHitPoints,
  passivePerception,
  portraitGradient,
  preparedSpellCount,
  proficiencyBonus,
  sigilFor,
  skillModifier,
  spellAttackBonus,
  spellSaveDc,
} from './characterRules';

describe('abilityModifier', () => {
  it.each([
    [1, -5],
    [3, -4],
    [8, -1],
    [9, -1],
    [10, 0],
    [11, 0],
    [13, 1],
    [15, 2],
    [18, 4],
    [20, 5],
  ])('maps a score of %i to modifier %i', (score, expected) => {
    expect(abilityModifier(score)).toBe(expected);
  });
});

describe('formatModifier', () => {
  it('prefixes non-negative values with +', () => {
    expect(formatModifier(3)).toBe('+3');
    expect(formatModifier(0)).toBe('+0');
  });

  it('leaves the native minus sign on negative values', () => {
    expect(formatModifier(-2)).toBe('-2');
  });
});

describe('proficiencyBonus', () => {
  it.each([1, 2, 3, 4])('is +2 at level %i', (level) => {
    expect(proficiencyBonus(level)).toBe(2);
  });

  it('is +3 at level 5', () => {
    expect(proficiencyBonus(5)).toBe(3);
  });
});

describe('armorClass', () => {
  it('is 10 + Dex modifier with no Unarmored Defense feature', () => {
    expect(
      armorClass({
        className: 'Wizard',
        dexterityModifier: 2,
        constitutionModifier: 1,
        wisdomModifier: 0,
        classFeatures: [],
      }),
    ).toBe(12);
  });

  it("adds the Barbarian's Constitution modifier when Unarmored Defense is unlocked at level 1", () => {
    expect(
      armorClass({
        className: 'Barbarian',
        dexterityModifier: 1,
        constitutionModifier: 3,
        wisdomModifier: 0,
        classFeatures: [{ name: 'Unarmored Defense', pivot: { level_required: 1 } }],
      }),
    ).toBe(14);
  });

  it('ignores an Unarmored Defense feature that only unlocks at a later level', () => {
    expect(
      armorClass({
        className: 'Barbarian',
        dexterityModifier: 1,
        constitutionModifier: 3,
        wisdomModifier: 0,
        classFeatures: [{ name: 'Unarmored Defense', pivot: { level_required: 3 } }],
      }),
    ).toBe(11);
  });
});

describe('abilityAbbreviation', () => {
  it('returns the known PHB abbreviation', () => {
    expect(abilityAbbreviation('Charisma')).toBe('CHA');
  });

  it('falls back to the first three letters, upper-cased', () => {
    expect(abilityAbbreviation('Luck')).toBe('LUC');
  });
});

describe('sigilFor', () => {
  it('takes one letter per word for a multi-word name', () => {
    expect(sigilFor('Half-Elf')).toBe('HE');
  });

  it('takes the first two letters of a single-word name', () => {
    expect(sigilFor('Dragonborn')).toBe('Dr');
  });
});

describe('initialsOf', () => {
  it('takes the first letter of up to the first two words', () => {
    expect(initialsOf('Kaelith Duskwhisper')).toBe('KD');
    expect(initialsOf('Rook')).toBe('R');
    expect(initialsOf('  ')).toBe('');
  });
});

describe('portraitGradient', () => {
  it('cycles through the gradient set by index', () => {
    expect(portraitGradient(0)).toContain('var(--crimson-bright)');
    expect(portraitGradient(3)).toBe(portraitGradient(0));
  });
});

describe('applyRacialBonuses', () => {
  it('adds each ability_bonuses pivot value onto the matching base score', () => {
    const race = {
      ability_bonuses: [
        { id: 1, pivot: { bonus_value: 2 } },
        { id: 3, pivot: { bonus_value: 1 } },
      ],
    };

    expect(applyRacialBonuses({ 1: 10, 2: 10, 3: 10 }, race)).toEqual({ 1: 12, 2: 10, 3: 11 });
  });

  it('leaves base scores untouched when the race has no bonuses', () => {
    expect(applyRacialBonuses({ 1: 10 }, { ability_bonuses: [] })).toEqual({ 1: 10 });
    expect(applyRacialBonuses({ 1: 10 }, null)).toEqual({ 1: 10 });
  });
});

describe('skillModifier', () => {
  it('ignores proficiency bonus when not proficient', () => {
    expect(skillModifier(2, 2, false, false)).toBe(2);
  });

  it('adds proficiency bonus once when proficient', () => {
    expect(skillModifier(2, 2, true, false)).toBe(4);
  });

  it('doubles proficiency bonus with expertise', () => {
    expect(skillModifier(2, 2, true, true)).toBe(6);
  });
});

describe('passivePerception', () => {
  it('is 10 + the Perception skill modifier', () => {
    expect(passivePerception(3)).toBe(13);
  });
});

describe('spellSaveDc', () => {
  it('is 8 + proficiency + spellcasting modifier', () => {
    expect(spellSaveDc(2, 3)).toBe(13);
  });
});

describe('spellAttackBonus', () => {
  it('is proficiency + spellcasting modifier', () => {
    expect(spellAttackBonus(2, 3)).toBe(5);
  });
});

describe('preparedSpellCount', () => {
  it.each([
    [3, 4],
    [0, 1],
    [-1, 1],
  ])('is modifier + 1, minimum 1 (modifier %i -> %i)', (modifier, expected) => {
    expect(preparedSpellCount(modifier)).toBe(expected);
  });
});

describe('breathWeaponSaveDc', () => {
  it('is 8 + proficiency + CON modifier', () => {
    expect(breathWeaponSaveDc(2, 1)).toBe(11);
  });
});

describe('hitDieFaces', () => {
  it('reads the faces from a "dN" string or a plain number', () => {
    expect(hitDieFaces('d12')).toBe(12);
    expect(hitDieFaces('d6')).toBe(6);
    expect(hitDieFaces(10)).toBe(10);
  });
});

describe('maxHitPoints', () => {
  it('uses the full hit die plus CON at level 1', () => {
    // Barbarian d12, CON +2: 12 + 2 = 14.
    expect(maxHitPoints(12, 2, 1)).toBe(14);
  });

  it('adds die / 2 + 1 + CON for every level after the first', () => {
    // Barbarian level 5, CON +2: 14 + 4 × (7 + 2) = 50.
    expect(maxHitPoints(12, 2, 5)).toBe(50);
    // Wizard d6 level 3, CON +0: 6 + 2 × 4 = 14.
    expect(maxHitPoints(6, 0, 3)).toBe(14);
  });

  it('adds a per-level racial bonus (Hill Dwarf)', () => {
    // Cleric d8 level 2, CON +3, +1/level: (8 + 3 + 1) + (5 + 3 + 1) = 21.
    expect(maxHitPoints(8, 3, 2, 1)).toBe(21);
  });

  it('never grants less than 1 hit point per level', () => {
    // d6, CON -5: max(1, 1) + 2 × max(1, -1) = 3.
    expect(maxHitPoints(6, -5, 3)).toBe(3);
  });
});
