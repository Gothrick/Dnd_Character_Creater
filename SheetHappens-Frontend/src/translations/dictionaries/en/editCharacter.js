// EditCharacterPage strings (see EditCharacterPage.jsx). Field labels are
// shared with the creation wizard (wizard.details / wizard.background).
/**
 * English interface strings for the character edit page (namespace "editCharacter").
 *
 * @type {object}
 */
export default {
  title: 'Edit {{name}}',
  subtitle: 'Changes are saved to your character sheet.',
  backToSheet: 'Back to sheet',
  identityTitle: 'Character',
  lockedNote: "Race ({{race}}) and class ({{className}}) can't be changed after creation: every rule on the sheet depends on them.",
  nameRequired: 'Your character needs a name.',
  hitPointsTitle: 'Hit points',
  currentHitPoints: 'Current hit points',
  maxHitPoints: 'Maximum: {{max}}',
  maxHitPointsHint: 'The maximum comes from your class hit die, Constitution and level. It goes up automatically when you level up.',
  outOfRange: 'Current hit points must be a whole number from 0 to {{max}}.',
  save: 'Save changes',
  saving: 'Saving…',
  saveError: "Couldn't save this character.",
  deleteTitle: 'Delete character',
  deleteNote: 'Deleting a character removes it and its sheet for good, and frees one of your five character slots.',
  deleteTrigger: 'Delete this character',
  deleteConfirm: 'Delete {{name}} permanently? This cannot be undone.',
  deleteYes: 'Yes, delete',
  deleteNo: 'Cancel',
  deleting: 'Deleting…',
  deleteError: "Couldn't delete this character.",
};
