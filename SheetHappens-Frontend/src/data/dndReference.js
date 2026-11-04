// Static Player's Handbook (5E) reference data, ported from the design
// mock-up (design/maquette/html/sheet-happens.html — RACES/CLASSES/ABILITIES).
// Used only to flesh out the public sample-character preview: the real
// character data (once creation is wired up) comes from the API's
// /references/* endpoints instead.

/**
 * Static race data for the sample characters (bonuses, speed, traits...). Not the API's race data.
 *
 * @type {object[]}
 */
export const RACES = [
  {
    id: 'human',
    name: 'Human',
    sigil: 'Hu',
    speed: 30,
    bonuses: { STR: 1, DEX: 1, CON: 1, INT: 1, WIS: 1, CHA: 1 },
    blurb: 'Ambitious and adaptable, with a small bonus spread across every ability.',
    traits: ['+1 all abilities', 'Extra language'],
  },
  {
    id: 'elf',
    name: 'Elf',
    sigil: 'El',
    speed: 30,
    bonuses: { DEX: 2, INT: 1 },
    blurb: 'Graceful and keen-sighted, at home in moonlit forests and old libraries alike.',
    traits: ['Darkvision', 'Fey Ancestry', 'Trance'],
  },
  {
    id: 'dwarf',
    name: 'Dwarf',
    sigil: 'Dw',
    speed: 25,
    bonuses: { CON: 2, WIS: 1 },
    blurb: 'Stout and steady, hardened by mountain holds and generations of craft.',
    traits: ['Darkvision', 'Dwarven Resilience', 'Stonecunning'],
  },
  {
    id: 'halfling',
    name: 'Halfling',
    sigil: 'Ha',
    speed: 25,
    bonuses: { DEX: 2, CHA: 1 },
    blurb: 'Small, lucky, and quick to slip out of harm’s way.',
    traits: ['Lucky', 'Brave', 'Nimble'],
  },
  {
    id: 'dragonborn',
    name: 'Dragonborn',
    sigil: 'Dr',
    speed: 30,
    bonuses: { STR: 2, CHA: 1 },
    blurb: 'Draconic ancestry gives you a breath weapon and a proud clan name.',
    traits: ['Breath Weapon', 'Damage Resistance'],
  },
  {
    id: 'gnome',
    name: 'Gnome',
    sigil: 'Gn',
    speed: 25,
    bonuses: { INT: 2, CON: 1 },
    blurb: 'Curious and clever, with a mind that resists magical tampering.',
    traits: ['Darkvision', 'Gnome Cunning'],
  },
  {
    id: 'half-elf',
    name: 'Half-Elf',
    sigil: 'He',
    speed: 30,
    bonuses: { CHA: 2, DEX: 1, CON: 1 },
    blurb: 'Walks between two worlds, charming and versatile in both.',
    traits: ['Darkvision', 'Fey Ancestry', 'Skill Versatility'],
  },
  {
    id: 'half-orc',
    name: 'Half-Orc',
    sigil: 'Ho',
    speed: 30,
    bonuses: { STR: 2, CON: 1 },
    blurb: 'Powerful and relentless, able to shrug off blows that would fell others.',
    traits: ['Darkvision', 'Relentless Endurance', 'Savage Attacks'],
  },
  {
    id: 'tiefling',
    name: 'Tiefling',
    sigil: 'Ti',
    speed: 30,
    bonuses: { CHA: 2, INT: 1 },
    blurb: 'Infernal heritage grants a sharp mind, a silver tongue, and a resistance to fire.',
    traits: ['Darkvision', 'Hellish Resistance', 'Infernal Legacy'],
  },
];

/**
 * Static class data for the sample characters (hit die, proficiencies, skill options, weapon...). Not the API's class data.
 *
 * @type {object[]}
 */
export const CLASSES = [
  {
    id: 'barbarian',
    name: 'Barbarian',
    sigil: 'Br',
    hitDie: 12,
    primary: 'Strength',
    saves: ['STR', 'CON'],
    blurb: 'A furious warrior who shrugs off damage and hits harder the angrier they get.',
    skillOptions: ['Animal Handling', 'Athletics', 'Intimidation', 'Nature', 'Perception', 'Survival'],
    features: [
      { n: 'Rage', d: 'Fly into a battle fury for bonus melee damage and resistance to physical damage.' },
      { n: 'Unarmored Defense', d: 'AC equals 10 + Dexterity modifier + Constitution modifier without armor.' },
    ],
    armorTraining: { light: true, medium: true, heavy: false, shields: true },
    weaponProficiencies: 'Simple and martial weapons',
    toolProficiencies: null,
    weapon: { name: 'Greataxe', damage: '1d12', type: 'slashing', ability: 'STR' },
  },
  {
    id: 'cleric',
    name: 'Cleric',
    sigil: 'Cl',
    hitDie: 8,
    primary: 'Wisdom',
    saves: ['WIS', 'CHA'],
    blurb: 'A conduit for divine power, mixing healing magic with battlefield support.',
    skillOptions: ['History', 'Insight', 'Medicine', 'Persuasion', 'Religion'],
    features: [
      { n: 'Spellcasting', d: 'Prepare and cast divine spells using Wisdom.' },
      { n: 'Divine Domain', d: 'Choose a domain that grants extra spells and a special feature.' },
    ],
    armorTraining: { light: true, medium: true, heavy: false, shields: true },
    weaponProficiencies: 'Simple weapons',
    toolProficiencies: null,
    weapon: { name: 'Mace', damage: '1d6', type: 'bludgeoning', ability: 'STR' },
  },
  {
    id: 'fighter',
    name: 'Fighter',
    sigil: 'Fi',
    hitDie: 10,
    primary: 'Strength or Dexterity',
    saves: ['STR', 'CON'],
    blurb: 'A master of weapons and tactics, reliable in nearly any kind of fight.',
    skillOptions: [
      'Acrobatics',
      'Animal Handling',
      'Athletics',
      'History',
      'Insight',
      'Intimidation',
      'Perception',
      'Survival',
    ],
    features: [
      { n: 'Fighting Style', d: 'Adopt a combat specialty such as Defense, Dueling or Archery.' },
      { n: 'Second Wind', d: 'Regain a burst of hit points once per rest as a bonus action.' },
    ],
    armorTraining: { light: true, medium: true, heavy: true, shields: true },
    weaponProficiencies: 'Simple and martial weapons',
    toolProficiencies: null,
    weapon: { name: 'Longsword', damage: '1d8', type: 'slashing', ability: 'STR' },
  },
  {
    id: 'wizard',
    name: 'Wizard',
    sigil: 'Wz',
    hitDie: 6,
    primary: 'Intelligence',
    saves: ['INT', 'WIS'],
    blurb: 'A scholar of the arcane, trading raw toughness for a growing spellbook.',
    skillOptions: ['Arcana', 'History', 'Insight', 'Investigation', 'Medicine', 'Religion'],
    features: [
      { n: 'Spellcasting', d: 'Prepare and cast arcane spells from a spellbook using Intelligence.' },
      { n: 'Arcane Recovery', d: 'Recover some spell slots on a short rest, once per day.' },
    ],
    armorTraining: { light: false, medium: false, heavy: false, shields: false },
    weaponProficiencies: 'Daggers, darts, slings, quarterstaffs, light crossbows',
    toolProficiencies: null,
    weapon: { name: 'Quarterstaff', damage: '1d6', type: 'bludgeoning', ability: 'STR' },
  },
  {
    id: 'rogue',
    name: 'Rogue',
    sigil: 'Ro',
    hitDie: 8,
    primary: 'Dexterity',
    saves: ['DEX', 'INT'],
    blurb: 'Quick, subtle, and lethal when the enemy least expects it.',
    skillOptions: [
      'Acrobatics',
      'Athletics',
      'Deception',
      'Insight',
      'Intimidation',
      'Investigation',
      'Perception',
      'Performance',
      'Persuasion',
      'Sleight of Hand',
      'Stealth',
    ],
    features: [
      { n: 'Expertise', d: 'Double the proficiency bonus for two chosen skills.' },
      { n: 'Sneak Attack', d: 'Deal extra damage once per turn when you have advantage or an ally nearby.' },
      { n: 'Thieves’ Cant', d: 'Speak in a secret coded dialect known only to rogues.' },
    ],
    armorTraining: { light: true, medium: false, heavy: false, shields: false },
    weaponProficiencies: 'Simple weapons, hand crossbows, longswords, rapiers, shortswords',
    toolProficiencies: "Thieves' tools",
    weapon: { name: 'Shortsword', damage: '1d6', type: 'piercing', ability: 'DEX', finesse: true },
  },
];

/**
 * The six abilities, with their abbreviation as id and a short hint.
 *
 * @type {Array<{id: string, name: string, hint: string}>}
 */
export const ABILITIES = [
  { id: 'STR', name: 'Strength', hint: 'Melee attacks, carrying capacity' },
  { id: 'DEX', name: 'Dexterity', hint: 'AC, initiative, ranged attacks' },
  { id: 'CON', name: 'Constitution', hint: 'Hit points, endurance' },
  { id: 'INT', name: 'Intelligence', hint: 'Arcane knowledge, investigation' },
  { id: 'WIS', name: 'Wisdom', hint: 'Perception, insight, divine magic' },
  { id: 'CHA', name: 'Charisma', hint: 'Persuasion, force of personality' },
];

// Every 5E skill and the ability it's checked against — used to render the
// full skill list grouped by ability, like the official character sheet,
// instead of only listing whatever a class happens to offer proficiency in.
/**
 * Every 5e skill and the ability it uses.
 *
 * @type {Array<{name: string, ability: string}>}
 */
export const SKILLS = [
  { name: 'Athletics', ability: 'STR' },
  { name: 'Acrobatics', ability: 'DEX' },
  { name: 'Sleight of Hand', ability: 'DEX' },
  { name: 'Stealth', ability: 'DEX' },
  { name: 'Arcana', ability: 'INT' },
  { name: 'History', ability: 'INT' },
  { name: 'Investigation', ability: 'INT' },
  { name: 'Nature', ability: 'INT' },
  { name: 'Religion', ability: 'INT' },
  { name: 'Animal Handling', ability: 'WIS' },
  { name: 'Insight', ability: 'WIS' },
  { name: 'Medicine', ability: 'WIS' },
  { name: 'Perception', ability: 'WIS' },
  { name: 'Survival', ability: 'WIS' },
  { name: 'Deception', ability: 'CHA' },
  { name: 'Intimidation', ability: 'CHA' },
  { name: 'Performance', ability: 'CHA' },
  { name: 'Persuasion', ability: 'CHA' },
];

// Flavor only (no mechanical effect in this simplified level 1-5 builder) —
// used to fill in the "Background" field on the sample sheet.
/**
 * Background names used to fill in the sample sheets.
 *
 * @type {string[]}
 */
export const BACKGROUNDS = ['Acolyte', 'Charlatan', 'Criminal', 'Folk Hero', 'Hermit', 'Noble', 'Sage', 'Soldier'];

/**
 * Finds a race in {@link RACES}.
 *
 * @param {string} id - Race id, e.g. "elf".
 * @returns {object|undefined} The race, or undefined if unknown.
 */
export function raceOf(id) {
  return RACES.find((r) => r.id === id);
}

/**
 * Finds a class in {@link CLASSES}.
 *
 * @param {string} id - Class id, e.g. "wizard".
 * @returns {object|undefined} The class, or undefined if unknown.
 */
export function classOf(id) {
  return CLASSES.find((c) => c.id === id);
}

/**
 * Ability modifier of a score (PHB: (score - 10) / 2, rounded down).
 *
 * @param {number} score - Ability score.
 * @returns {number} The modifier.
 */
export function abilityModifierNumber(score) {
  return Math.floor((score - 10) / 2);
}

/**
 * Ability modifier of a score, formatted with its sign.
 *
 * @param {number} score - Ability score.
 * @returns {string} The modifier, e.g. "+2" or "-1".
 */
export function abilityModifier(score) {
  const m = abilityModifierNumber(score);
  return (m >= 0 ? '+' : '') + m;
}

/**
 * Formats a number with its sign.
 *
 * @param {number} n - The number.
 * @returns {string} E.g. "+3", "0" shown as "+0", "-1".
 */
export function formatModifier(n) {
  return (n >= 0 ? '+' : '') + n;
}

/**
 * Initials of a name (first letter of its first two words, uppercase).
 *
 * @param {string} name - The name.
 * @returns {string} The initials, e.g. "KD".
 */
export function initialsOf(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}
