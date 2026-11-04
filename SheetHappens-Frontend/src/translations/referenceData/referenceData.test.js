import { describe, expect, it } from 'vitest';
import { translateReferenceValue } from './index';
import fr from './fr';

// Mirrors the exact English values the backend seeders create (see
// SheetHappens-Backend/database/seeders/*Seeder.php), hand-copied from the
// Player's Handbook data those seeders encode rather than derived from
// fr.js itself — so this test catches a seeder addition (like the weapon
// list) that shipped without a matching French entry, which is exactly the
// bug this suite guards against.
// SpellSeeder: Cleric and Wizard spells, cantrips to level 3.
const SEEDED_SPELLS = [
  'Guidance', 'Resistance', 'Sacred Flame', 'Spare the Dying', 'Thaumaturgy', 'Light', 'Mending',
  'Acid Splash', 'Chill Touch', 'Dancing Lights', 'Fire Bolt', 'Mage Hand', 'Message', 'Minor Illusion',
  'Poison Spray', 'Prestidigitation', 'Ray of Frost', 'Shocking Grasp', 'True Strike',
  'Bless', 'Command', 'Create or Destroy Water', 'Cure Wounds', 'Detect Evil and Good', 'Detect Poison and Disease',
  'Guiding Bolt', 'Healing Word', 'Inflict Wounds', 'Purify Food and Drink', 'Sanctuary', 'Shield of Faith',
  'Detect Magic', 'Protection from Evil and Good', 'Mage Armor', 'Magic Missile', 'Shield', 'Identify', 'Sleep',
  'Burning Hands', 'Charm Person', 'Comprehend Languages', 'Feather Fall', 'Find Familiar', 'Grease',
  'Thunderwave', 'Silent Image',
  'Aid', 'Augury', 'Blindness/Deafness', 'Hold Person', 'Lesser Restoration', 'Prayer of Healing', 'Silence',
  'Spiritual Weapon', 'Zone of Truth', 'Blur', 'Darkvision', 'Invisibility', 'Knock', 'Levitate', 'Misty Step',
  'Mirror Image', 'Scorching Ray', 'Shatter', 'Suggestion', 'Web',
  'Beacon of Hope', 'Daylight', 'Dispel Magic', 'Mass Healing Word', 'Protection from Energy', 'Remove Curse',
  'Revivify', 'Speak with Dead', 'Spirit Guardians', 'Counterspell', 'Fireball', 'Fly', 'Haste',
  'Hypnotic Pattern', 'Lightning Bolt', 'Slow', 'Tongues',
];

const SEEDED_NAMES = {
  abilities: ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma'],
  skills: [
    'Acrobatics', 'Animal Handling', 'Arcana', 'Athletics', 'Deception', 'History', 'Insight',
    'Intimidation', 'Investigation', 'Medicine', 'Nature', 'Perception', 'Performance', 'Persuasion',
    'Religion', 'Sleight of Hand', 'Stealth', 'Survival',
  ],
  races: ['Dwarf', 'Elf', 'Halfling', 'Human', 'Dragonborn', 'Gnome', 'Half-Elf', 'Half-Orc', 'Tiefling'],
  classes: ['Barbarian', 'Cleric', 'Fighter', 'Rogue', 'Wizard'],
  weapons: [
    'Club', 'Dagger', 'Greatclub', 'Handaxe', 'Javelin', 'Light Hammer', 'Mace', 'Quarterstaff', 'Sickle', 'Spear',
    'Light Crossbow', 'Dart', 'Shortbow', 'Sling',
    'Battleaxe', 'Flail', 'Glaive', 'Greataxe', 'Greatsword', 'Halberd', 'Lance', 'Longsword', 'Maul',
    'Morningstar', 'Pike', 'Rapier', 'Scimitar', 'Shortsword', 'Trident', 'War Pick', 'Warhammer', 'Whip',
    'Blowgun', 'Hand Crossbow', 'Heavy Crossbow', 'Longbow',
  ],
  spells: SEEDED_SPELLS,
  spellDescriptions: SEEDED_SPELLS,
};

describe('translateReferenceValue', () => {
  it('returns the French name for a translated value', () => {
    expect(translateReferenceValue('fr', 'races', 'Elf')).toBe('Elfe');
  });

  it('falls back to the original value for an unknown language', () => {
    expect(translateReferenceValue('de', 'races', 'Elf')).toBe('Elf');
  });

  it('falls back to the original value for an unknown category', () => {
    expect(translateReferenceValue('fr', 'weaponMaterials', 'Steel')).toBe('Steel');
  });

  it('falls back to the original value for a value missing from the dictionary', () => {
    expect(translateReferenceValue('fr', 'races', 'Orc')).toBe('Orc');
  });

  it('passes through null/undefined/empty values unchanged', () => {
    expect(translateReferenceValue('fr', 'races', null)).toBeNull();
    expect(translateReferenceValue('fr', 'races', undefined)).toBeUndefined();
    expect(translateReferenceValue('fr', 'races', '')).toBe('');
  });

  for (const [category, names] of Object.entries(SEEDED_NAMES)) {
    it(`has a French translation for every seeded ${category} name`, () => {
      for (const name of names) {
        expect(fr[category]?.[name], `fr.${category}["${name}"]`).toBeTruthy();
      }
    });
  }

  it('has no French race/class/skill/weapon entries the backend no longer seeds', () => {
    for (const [category, names] of Object.entries(SEEDED_NAMES)) {
      expect(Object.keys(fr[category] ?? {}).sort(), `fr.${category} keys`).toEqual([...names].sort());
    }
  });

  // Weapon.category/damage_type are fixed backend enums (see
  // WeaponSeeder), not free text, so they're covered separately from the
  // seeded-name categories above.
  const ENUM_VALUES = {
    weaponCategories: ['simple_melee', 'simple_ranged', 'martial_melee', 'martial_ranged'],
    weaponDamageTypes: ['bludgeoning', 'piercing', 'slashing'],
  };

  for (const [category, values] of Object.entries(ENUM_VALUES)) {
    it(`has a French translation for every ${category} enum value`, () => {
      for (const value of values) {
        expect(fr[category]?.[value], `fr.${category}["${value}"]`).toBeTruthy();
      }
    });
  }
});
