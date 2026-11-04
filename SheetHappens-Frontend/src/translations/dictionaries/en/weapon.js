// Weapon-related UI chrome shared by the character-creation wizard
// (WeaponsStep/WeaponSelector), ReviewStep and CharacterSheetPage. Weapon
// *names*, categories and damage types are Player's Handbook reference data
// from the backend and are translated separately — see
// src/translations/referenceData — this file only covers static labels.
/**
 * English interface strings for weapon labels shared by the wizard and the character sheet (namespace "weapon").
 *
 * @type {object}
 */
export default {
  sectionTitle: 'Weapons',
  none: 'None',
  noneCarried: 'No weapons carried yet.',
  equipped: 'Equipped',
  quantitySuffix: 'x{{quantity}}',
  chooseTitle: 'Choose starting weapons',
  chooseHint:
    'Optional. Pick the weapons your hero carries, how many of each, and which are equipped.',
  proficiencyHint:
    "Weapons in red aren't covered by your class or race proficiencies: you can still carry and use them, but you don't add your proficiency bonus to their attack rolls.",
  notProficient: 'Not proficient',
  decreaseQuantity: 'Decrease {{name}} quantity',
  increaseQuantity: 'Increase {{name}} quantity',
};
