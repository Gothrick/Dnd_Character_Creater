import { describe, expect, it } from 'vitest';
import { isStatHighlighted, statLabel } from './statHighlights';

describe('isStatHighlighted', () => {
  it('matches an element carrying one of the highlighted keys', () => {
    expect(isStatHighlighted(['armor_class'], ['armor_class', 'ability:Dexterity'])).toBe(true);
    expect(isStatHighlighted(['skill:Stealth', 'skills:expertise'], ['skills:expertise'])).toBe(true);
    expect(isStatHighlighted(['initiative'], ['armor_class'])).toBe(false);
  });

  it('lets a group key cover every ability or saving throw', () => {
    expect(isStatHighlighted(['ability:Wisdom'], ['abilities'])).toBe(true);
    expect(isStatHighlighted(['saving_throw:Charisma'], ['saving_throws'])).toBe(true);
    expect(isStatHighlighted(['skill:Arcana'], ['abilities'])).toBe(false);
  });

  it('highlights nothing when no feature is hovered', () => {
    expect(isStatHighlighted(['armor_class'], [])).toBe(false);
  });
});

describe('statLabel', () => {
  const t = (key, params) => (params ? `${key}(${params.ability})` : key);
  const tr = (category, value) => `${category}/${value}`;

  it('names abilities, saves and skills from the reference translations', () => {
    expect(statLabel('ability:Strength', t, tr)).toBe('abilities/Strength');
    expect(statLabel('saving_throw:Dexterity', t, tr)).toBe('characterSheet.stats.save(abilities/Dexterity)');
    expect(statLabel('skill:History', t, tr)).toBe('skills/History');
  });

  it('uses the sheet dictionary for every other key', () => {
    expect(statLabel('armor_class', t, tr)).toBe('characterSheet.stats.armor_class');
    expect(statLabel('skills:expertise', t, tr)).toBe('characterSheet.stats.skills:expertise');
  });
});
