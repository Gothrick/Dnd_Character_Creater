// Player's Handbook (5E, levels 1-5) derived-stat math the API itself does
// not compute — StoreCharacterRequest treats armor_class and every ability
// score as plain, already-final inputs (see SheetHappens-Backend/docs/API.md).
// The character-creation wizard is therefore the thing that has to get
// these right before it ever calls POST /characters. Hit points mirror the
// backend's CharacterCalculator::maxHitPoints for the wizard's live preview
// only — a saved character's hit points always come from the API.
import { translateReferenceValue } from '../translations/referenceData';

/**
 * Ability modifier of a score (PHB: (score - 10) / 2, rounded down).
 *
 * @param {number} score - Ability score.
 * @returns {number} The modifier.
 */
export function abilityModifier(score) {
  return Math.floor((score - 10) / 2);
}

/**
 * Formats a modifier with its sign.
 *
 * @param {number} value - The modifier.
 * @returns {string} E.g. "+2", "+0" or "-1".
 */
export function formatModifier(value) {
  return (value >= 0 ? '+' : '') + value;
}

// PHB p.15: proficiency bonus is +2 at levels 1-4 and +3 at level 5 (this
// project never goes past level 5).
/**
 * Proficiency bonus for a level (PHB p.15): +2 at levels 1-4, +3 at level 5.
 *
 * @param {number} level - Character level.
 * @returns {number} The proficiency bonus.
 */
export function proficiencyBonus(level) {
  return level >= 5 ? 3 : 2;
}

// PHB p.14: unarmored AC is 10 + Dexterity modifier. A few classes trade
// that for an "Unarmored Defense" feature with an alternate formula. Of the
// classes this project's backend seeds (see CharacterClassSeeder /
// FeatureSeeder), only the Barbarian has one, adding Constitution instead of
// armor; Monk's Wisdom-based version is listed for completeness but isn't
// seeded, so it never currently matches.
const UNARMORED_DEFENSE_SECONDARY_ABILITY = {
  Barbarian: 'Constitution',
  Monk: 'Wisdom',
};

/**
 * @param {object} args
 * @param {string} args.className
 * @param {number} args.dexterityModifier
 * @param {number} args.constitutionModifier
 * @param {number} args.wisdomModifier
 * @param {Array<{name: string, pivot?: {level_required?: number}}>} [args.classFeatures]
 */
export function armorClass({
  className,
  dexterityModifier,
  constitutionModifier,
  wisdomModifier,
  classFeatures = [],
}) {
  const hasUnarmoredDefense = classFeatures.some(
    (feature) => feature.name === 'Unarmored Defense' && (feature.pivot?.level_required ?? null) === 1,
  );
  const secondaryAbility = hasUnarmoredDefense ? UNARMORED_DEFENSE_SECONDARY_ABILITY[className] : null;

  if (secondaryAbility === 'Constitution') {
    return 10 + dexterityModifier + constitutionModifier;
  }
  if (secondaryAbility === 'Wisdom') {
    return 10 + dexterityModifier + wisdomModifier;
  }
  return 10 + dexterityModifier;
}

// Class skill-choice counts, spellcasting ability, prof./expertise flags
// etc. are now server-driven (GET /references/classes exposes
// skill_choice_count directly) instead of hardcoded here — read
// classInfo.skill_choice_count at the call site.

/**
 * Skill modifier: the ability modifier, plus the proficiency bonus if proficient (twice with Expertise).
 *
 * @param {number} abilityModifier - Modifier of the skill's ability.
 * @param {number} proficiencyBonusValue - The character's proficiency bonus.
 * @param {boolean} isProficient - Whether the character is proficient in the skill.
 * @param {boolean} hasExpertise - Whether the character has Expertise in the skill.
 * @returns {number} The skill modifier.
 */
export function skillModifier(abilityModifier, proficiencyBonusValue, isProficient, hasExpertise) {
  if (!isProficient) return abilityModifier;
  return abilityModifier + proficiencyBonusValue * (hasExpertise ? 2 : 1);
}

/**
 * Number of faces of a hit die given as "d12" (or 12).
 * @param {string|number} hitDie
 * @returns {number}
 */
export function hitDieFaces(hitDie) {
  return Number.parseInt(String(hitDie).replace(/^d/i, ''), 10);
}

/**
 * PHB p.15 fixed hit points: the full hit die at 1st level, then
 * (die / 2 + 1) for every later level, each level adding the Constitution
 * modifier and any per-level racial bonus (Hill Dwarf's Dwarven Toughness).
 * A level never grants less than 1 hit point. Same formula as the backend's
 * CharacterCalculator::maxHitPoints.
 * @param {number} faces - hit die faces (6, 8, 10 or 12).
 * @param {number} constitutionModifier
 * @param {number} level
 * @param {number} [bonusPerLevel]
 * @returns {number}
 */
export function maxHitPoints(faces, constitutionModifier, level, bonusPerLevel = 0) {
  const firstLevel = Math.max(1, faces + constitutionModifier + bonusPerLevel);
  const laterLevel = Math.max(1, Math.floor(faces / 2) + 1 + constitutionModifier + bonusPerLevel);
  return firstLevel + laterLevel * (Math.max(1, level) - 1);
}

/**
 * Passive Perception: 10 + the Perception skill modifier.
 *
 * @param {number} perceptionSkillModifier - The Perception modifier.
 * @returns {number} The passive Perception.
 */
export function passivePerception(perceptionSkillModifier) {
  return 10 + perceptionSkillModifier;
}

/**
 * Spell save DC: 8 + proficiency bonus + spellcasting ability modifier.
 *
 * @param {number} proficiencyBonusValue - The character's proficiency bonus.
 * @param {number} spellcastingAbilityModifier - Modifier of the spellcasting ability.
 * @returns {number} The spell save DC.
 */
export function spellSaveDc(proficiencyBonusValue, spellcastingAbilityModifier) {
  return 8 + proficiencyBonusValue + spellcastingAbilityModifier;
}

/**
 * Spell attack bonus: proficiency bonus + spellcasting ability modifier.
 *
 * @param {number} proficiencyBonusValue - The character's proficiency bonus.
 * @param {number} spellcastingAbilityModifier - Modifier of the spellcasting ability.
 * @returns {number} The spell attack bonus.
 */
export function spellAttackBonus(proficiencyBonusValue, spellcastingAbilityModifier) {
  return proficiencyBonusValue + spellcastingAbilityModifier;
}

/**
 * Number of spells a level 1 caster can prepare: spellcasting modifier + level 1, at least 1.
 *
 * @param {number} spellcastingAbilityModifier - Modifier of the spellcasting ability.
 * @returns {number} The number of prepared spells.
 */
export function preparedSpellCount(spellcastingAbilityModifier) {
  return Math.max(1, spellcastingAbilityModifier + 1);
}

/**
 * Dragonborn breath weapon save DC: 8 + proficiency bonus + Constitution modifier.
 *
 * @param {number} proficiencyBonusValue - The character's proficiency bonus.
 * @param {number} constitutionModifier - The Constitution modifier.
 * @returns {number} The save DC.
 */
export function breathWeaponSaveDc(proficiencyBonusValue, constitutionModifier) {
  return 8 + proficiencyBonusValue + constitutionModifier;
}

// Abilities come back from the API as { id, name: "Strength", ... } with no
// abbreviation column. These short codes are display-only — never sent back
// to the API — so an ability added later without an entry here (or in
// src/translations/referenceData) still renders (just with a 3-letter
// guess) instead of breaking. See src/translations/referenceData for the
// French abbreviations this falls back to translateReferenceValue for.
const ABILITY_ABBREVIATIONS = {
  Strength: 'STR',
  Dexterity: 'DEX',
  Constitution: 'CON',
  Intelligence: 'INT',
  Wisdom: 'WIS',
  Charisma: 'CHA',
};

/**
 * Short code of an ability in the given language (e.g. "STR", or "FOR" in French).
 * Unknown abilities get the first three letters of their name.
 *
 * @param {string} abilityName - English ability name, e.g. "Strength".
 * @param {string} [languageKey=en] - Current UI language.
 * @returns {string} The abbreviation.
 */
export function abilityAbbreviation(abilityName, languageKey = 'en') {
  const translated = translateReferenceValue(languageKey, 'abilityAbbreviations', abilityName);
  if (translated !== abilityName) return translated;
  return ABILITY_ABBREVIATIONS[abilityName] ?? abilityName.slice(0, 3).toUpperCase();
}

// A short, display-only glyph for a race/class option card (the API has no
// abbreviation column for either) — one letter per word for a multi-word
// name ("Half-Elf" -> "HE"), otherwise the first two letters ("Dragonborn"
// -> "Dr").
/**
 * Short badge text for a race or class card: initials of a multi-word name, otherwise its first two letters.
 *
 * @param {string} name - Race or class name, e.g. "Half-Elf".
 * @returns {string} E.g. "HE" or "Dr".
 */
export function sigilFor(name) {
  const words = name.split(/[\s-]+/).filter(Boolean);
  if (words.length > 1) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return name.slice(0, 2);
}

/**
 * Initials of a name (first letter of its first two words, uppercase).
 *
 * @param {string} name - The name.
 * @returns {string} The initials.
 */
export function initialsOf(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

// Rotates through a small, theme-reactive gradient set for character
// portraits/avatars (dashboard cards, the creation review step) — mirrors
// portraitGradient() in src/data/sampleCharacters.js, which stays a
// separate copy since that module is scoped to the public sample-character
// preview pages, not real character data.
const PORTRAIT_GRADIENTS = [
  ['var(--crimson-bright)', 'var(--crimson-dim)'],
  ['var(--gold-bright)', 'var(--gold-dim)'],
  ['var(--gold-bright)', 'var(--crimson-dim)'],
];

/**
 * CSS gradient for a character avatar, picked from the theme colours by index.
 *
 * @param {number} seedIndex - Index of the character.
 * @returns {string} A CSS linear-gradient.
 */
export function portraitGradient(seedIndex) {
  const [from, to] = PORTRAIT_GRADIENTS[seedIndex % PORTRAIT_GRADIENTS.length];
  return `linear-gradient(160deg, ${from}, ${to})`;
}

/**
 * Layers a race's ability_bonuses pivot values onto base scores produced by
 * an ability-score generation method.
 * @param {Record<number, number>} baseScoresByAbilityId
 * @param {{ ability_bonuses?: Array<{ id: number, pivot?: { bonus_value?: number } }> }} race
 * @returns {Record<number, number>}
 */
export function applyRacialBonuses(baseScoresByAbilityId, race) {
  const result = { ...baseScoresByAbilityId };
  (race?.ability_bonuses ?? []).forEach((ability) => {
    const bonus = ability.pivot?.bonus_value ?? 0;
    result[ability.id] = (result[ability.id] ?? 0) + bonus;
  });
  return result;
}

/**
 * Same as applyRacialBonuses, extended with a subrace's own bonuses and a
 * Half-Elf-style flexible +N applied to player-chosen abilities.
 * @param {Record<number, number>} baseScoresByAbilityId
 * @param {object|null} race
 * @param {object|null} subrace
 * @param {number[]} choiceAbilityIds
 * @returns {Record<number, number>}
 */
export function applyAllAbilityBonuses(baseScoresByAbilityId, race, subrace, choiceAbilityIds = []) {
  let result = applyRacialBonuses(baseScoresByAbilityId, race);
  (subrace?.ability_bonuses ?? []).forEach((ability) => {
    const bonus = ability.pivot?.bonus_value ?? 0;
    result[ability.id] = (result[ability.id] ?? 0) + bonus;
  });
  const amount = race?.extra_ability_choice_amount ?? 0;
  choiceAbilityIds.forEach((abilityId) => {
    result[abilityId] = (result[abilityId] ?? 0) + amount;
  });
  return result;
}

/**
 * Splits a background's fixed skills into the ones that can be kept as-is
 * and the ones that duplicate a skill already granted by race/class (and so
 * need a player-chosen substitute — see SkillsStep). Mirrors
 * CharacterRuleValidator::validateSkills on the backend.
 * @param {Array<{id: number}>} backgroundSkills
 * @param {number[]} alreadyGrantedIds
 * @returns {{ kept: Array<{id: number}>, duplicated: Array<{id: number}> }}
 */
export function splitBackgroundSkills(backgroundSkills, alreadyGrantedIds) {
  const kept = backgroundSkills.filter((skill) => !alreadyGrantedIds.includes(skill.id));
  const duplicated = backgroundSkills.filter((skill) => alreadyGrantedIds.includes(skill.id));
  return { kept, duplicated };
}
