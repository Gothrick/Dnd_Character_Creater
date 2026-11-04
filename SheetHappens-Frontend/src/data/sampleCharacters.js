// Generates the public "sample characters" shown on /preview-characters.
// These are hype content for logged-out visitors — not real API data, since
// /api/references/* and /api/characters require a Sanctum session. Every
// value is randomized client-side from the same race/class reference data
// the real builder will eventually use.
import { ABILITIES, BACKGROUNDS, CLASSES, RACES } from './dndReference';

const FIRST_NAMES = [
  'Kaelith', 'Borin', 'Sylas', 'Nadiya', 'Thrun', 'Elowen', 'Marrek', 'Ysolde',
  'Grimm', 'Aveline', 'Corwin', 'Ilyana', 'Doran', 'Fenna', 'Kestrel', 'Varyn',
];
const LAST_NAMES = [
  'Duskwhisper', 'Ironfoot', 'Nightshade', 'Stormcaller', 'Blackwood', 'Emberfall',
  'Wren', 'Ashgrove', 'Hollowmere', 'Brightblade', 'Faewind', 'Thornbury',
];

const INVENTORY_BY_CLASS = {
  barbarian: [{ n: 'Greataxe', q: 1 }, { n: 'Handaxes', q: 4 }, { n: "Explorer's pack", q: 1 }],
  cleric: [{ n: 'Mace', q: 1 }, { n: 'Holy symbol', q: 1 }, { n: 'Chain shirt', q: 1 }],
  fighter: [{ n: 'Longsword', q: 1 }, { n: 'Shield', q: 1 }, { n: 'Chain mail', q: 1 }],
  wizard: [{ n: 'Spellbook', q: 1 }, { n: 'Component pouch', q: 1 }, { n: 'Quarterstaff', q: 1 }],
  rogue: [{ n: 'Shortsword', q: 2 }, { n: "Thieves' tools", q: 1 }, { n: 'Leather armor', q: 1 }],
};

// Only ever the active theme's own two hues, combined a few different ways —
// mirrors portraitGradient() from the mock-up so cards stay theme-reactive.
const PORTRAIT_GRADIENTS = [
  ['var(--crimson-bright)', 'var(--crimson-dim)'],
  ['var(--gold-bright)', 'var(--gold-dim)'],
  ['var(--gold-bright)', 'var(--crimson-dim)'],
];

/**
 * CSS gradient for a sample card, picked from the theme colours by index.
 *
 * @param {number} seedIndex - Card index.
 * @returns {string} A CSS linear-gradient.
 */
export function portraitGradient(seedIndex) {
  const [from, to] = PORTRAIT_GRADIENTS[seedIndex % PORTRAIT_GRADIENTS.length];
  return `linear-gradient(160deg, ${from}, ${to})`;
}

/**
 * Random integer between min and max, both included.
 *
 * @param {number} min - Lower bound.
 * @param {number} max - Upper bound.
 * @returns {number} The random integer.
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Picks a random element of a list.
 *
 * @param {Array} list - The list.
 * @returns {*} A random element.
 */
function pick(list) {
  return list[randomInt(0, list.length - 1)];
}

/**
 * Returns a shuffled copy of a list (Fisher-Yates). The original is not changed.
 *
 * @param {Array} list - The list.
 * @returns {Array} The shuffled copy.
 */
function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// A loose stand-in for point-buy: six scores in the 8-16 range, shuffled
// across abilities, then the race's fixed bonuses are layered on top.
/**
 * Spreads the standard array randomly over the abilities and adds the race's bonuses.
 *
 * @param {object} race - Race from {@link RACES}.
 * @returns {Object<string, number>} Scores keyed by ability id ("STR", "DEX"...).
 */
function rollAbilityScores(race) {
  const base = shuffled([15, 14, 13, 12, 10, 8]);
  const scores = {};
  ABILITIES.forEach((ability, i) => {
    scores[ability.id] = base[i] + (race.bonuses[ability.id] || 0);
  });
  return scores;
}

/**
 * Ability modifier of a score (PHB: (score - 10) / 2, rounded down).
 *
 * @param {number} score - Ability score.
 * @returns {number} The modifier.
 */
function abilityMod(score) {
  return Math.floor((score - 10) / 2);
}

/**
 * Generates a random sample character (race, class, level 1-5, scores, skills, gear).
 * Tries to avoid race/class combinations already used.
 *
 * @param {number} seedIndex - Index of the character, used in its id.
 * @param {Set<string>} [usedCombos] - "race:class" pairs already used; the new pair is added to it.
 * @returns {object} The sample character.
 */
export function generateSampleCharacter(seedIndex, usedCombos = new Set()) {
  let race;
  let klass;
  let attempts = 0;
  do {
    race = pick(RACES);
    klass = pick(CLASSES);
    attempts += 1;
  } while (usedCombos.has(`${race.id}:${klass.id}`) && attempts < 20);
  usedCombos.add(`${race.id}:${klass.id}`);

  const level = randomInt(1, 5);
  const scores = rollAbilityScores(race);
  const dexMod = abilityMod(scores.DEX);
  const armored = ['fighter', 'cleric', 'barbarian'].includes(klass.id);
  const ac = (armored ? 15 : 11) + (armored ? 0 : dexMod);

  const skillCount = klass.id === 'rogue' ? 4 : 2;
  const skills = shuffled(klass.skillOptions).slice(0, skillCount);

  return {
    id: `${race.id}-${klass.id}-${seedIndex}`,
    name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
    background: pick(BACKGROUNDS),
    raceId: race.id,
    classId: klass.id,
    level,
    scores,
    hitDiceSpent: 0,
    deathSaves: { successes: 0, failures: 0 },
    ac,
    initiative: dexMod,
    speed: race.speed,
    skills,
    inventory: INVENTORY_BY_CLASS[klass.id] || [],
    subclass: null,
    bonusFeatures: [],
    feats: [],
  };
}

/**
 * Generates three sample characters with different race/class combinations.
 *
 * @returns {object[]} The three characters.
 */
export function generateSampleTrio() {
  const usedCombos = new Set();
  return [0, 1, 2].map((i) => generateSampleCharacter(i, usedCombos));
}
