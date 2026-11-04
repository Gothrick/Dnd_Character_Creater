/**
 * French interface strings for the character edit page (namespace "editCharacter").
 *
 * @type {object}
 */
export default {
  title: 'Modifier {{name}}',
  subtitle: 'Les modifications sont enregistrées sur votre fiche de personnage.',
  backToSheet: 'Retour à la fiche',
  identityTitle: 'Personnage',
  lockedNote: "La race ({{race}}) et la classe ({{className}}) ne peuvent plus être modifiées après la création : toutes les règles de la fiche en dépendent.",
  nameRequired: 'Votre personnage doit avoir un nom.',
  hitPointsTitle: 'Points de vie',
  currentHitPoints: 'Points de vie actuels',
  maxHitPoints: 'Maximum : {{max}}',
  maxHitPointsHint: 'Le maximum dépend du dé de vie de la classe, de la Constitution et du niveau. Il augmente automatiquement à chaque montée de niveau.',
  outOfRange: 'Les points de vie actuels doivent être un nombre entier de 0 à {{max}}.',
  save: 'Enregistrer',
  saving: 'Enregistrement…',
  saveError: "Impossible d'enregistrer ce personnage.",
  deleteTitle: 'Supprimer le personnage',
  deleteNote: 'Supprimer un personnage efface définitivement sa fiche et libère un de vos cinq emplacements.',
  deleteTrigger: 'Supprimer ce personnage',
  deleteConfirm: 'Supprimer {{name}} définitivement ? Cette action est irréversible.',
  deleteYes: 'Oui, supprimer',
  deleteNo: 'Annuler',
  deleting: 'Suppression…',
  deleteError: 'Impossible de supprimer ce personnage.',
};
