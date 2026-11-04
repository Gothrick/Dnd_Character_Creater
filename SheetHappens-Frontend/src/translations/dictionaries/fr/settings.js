/**
 * French interface strings for the settings page (namespace "settings").
 *
 * @type {object}
 */
export default {
  title: 'Paramètres',
  subtitle: 'Votre compte, votre table, votre style.',
  profile: {
    memberSince: 'Joueur depuis {{year}}',
    displayName: "Nom d'affichage",
    email: 'Courriel',
    homeTable: 'Table de jeu',
    homeTablePlaceholder: 'Où et quand vous jouez habituellement',
    saving: 'Enregistrement…',
    save: 'Enregistrer les modifications',
    saved: 'Profil enregistré.',
  },
  password: {
    title: 'Changer le mot de passe',
    current: 'Mot de passe actuel',
    new: 'Nouveau mot de passe',
    confirm: 'Confirmer le nouveau mot de passe',
    saving: 'Modification…',
    submit: 'Changer le mot de passe',
    saved: 'Mot de passe modifié.',
  },
  appearance: {
    title: "Apparence de l'application",
    note: "Choisissez une palette pour toute l'application. Elle est enregistrée sur votre compte.",
  },
  language: {
    title: 'Langue',
    note: "Choisissez la langue de l'interface. Elle est enregistrée sur votre compte.",
  },
  characterSlots: {
    title: 'Emplacements de personnages',
    counting: 'Comptage de vos personnages…',
    used: '{{used}} emplacement(s) de personnage utilisé(s) sur {{max}} pour ce compte.',
    ratio: '{{used}} / {{max}}',
  },
  dangerZone: {
    title: 'Zone de danger',
    note: 'La suppression de votre compte efface tous les personnages enregistrés. Cette action est irréversible.',
    confirmPassword: 'Confirmez avec votre mot de passe',
    deleting: 'Suppression…',
    deleteAccount: 'Supprimer mon compte',
    cancel: 'Annuler',
    confirmPrompt: 'Êtes-vous sûr de vouloir supprimer votre compte ?',
    confirmYes: 'Oui',
    confirmNo: 'Non',
    trigger: 'Supprimer le compte',
  },
};