// English reference-data overrides. The API already returns English names
// for every race/class/subclass/ability/skill/feature/weapon (see the
// backend seeders under SheetHappens-Backend/database/seeders), so English
// needs no translation table for those — the raw API value already is the
// English copy. Ability abbreviations, weapon categories and weapon damage
// types are the exceptions: they're either a display-only shorthand the API
// doesn't send (abbreviations, see src/lib/characterRules.js) or a raw
// backend enum value with no human label of its own (weapon category/
// damage_type, see WeaponSeeder) — so English needs its own display copy
// here too, symmetric with fr.js.
/**
 * English display labels for reference data the API doesn't send in readable form:
 * ability abbreviations, weapon categories and damage types.
 *
 * @type {object}
 */
export default {
  abilityAbbreviations: {
    Strength: 'STR',
    Dexterity: 'DEX',
    Constitution: 'CON',
    Intelligence: 'INT',
    Wisdom: 'WIS',
    Charisma: 'CHA',
  },
  weaponCategories: {
    simple_melee: 'Simple melee',
    simple_ranged: 'Simple ranged',
    martial_melee: 'Martial melee',
    martial_ranged: 'Martial ranged',
  },
  weaponDamageTypes: {
    bludgeoning: 'bludgeoning',
    piercing: 'piercing',
    slashing: 'slashing',
  },
  // Tool.category / background_tool.choice_category: another raw backend
  // enum with no label column of its own (ToolSeeder/BackgroundSeeder,
  // not yet written) — same reasoning as weaponCategories above.
  toolCategories: {
    gaming_set: 'Gaming set',
    musical_instrument: 'Musical instrument',
    artisan_tools: "Artisan's tools",
  },
  // DraconicAncestry.damage_type — raw enum, same reasoning.
  damageTypes: {
    acid: 'acid',
    cold: 'cold',
    fire: 'fire',
    lightning: 'lightning',
    poison: 'poison',
  },
  // DraconicAncestry.breath_shape — raw enum, same reasoning.
  breathShapes: {
    cone: 'cone',
    line: 'line',
  },
  // Spell.school — raw enum, same reasoning (just needs capitalizing in English).
  spellSchools: {
    abjuration: 'Abjuration',
    conjuration: 'Conjuration',
    divination: 'Divination',
    enchantment: 'Enchantment',
    evocation: 'Evocation',
    illusion: 'Illusion',
    necromancy: 'Necromancy',
    transmutation: 'Transmutation',
  },
};
