// SettingsPage strings, one key per card (see SettingsPage.jsx).
/**
 * English interface strings for the settings page (namespace "settings").
 *
 * @type {object}
 */
export default {
  title: 'Settings',
  subtitle: 'Your account, your table, your look.',
  profile: {
    memberSince: 'Player since {{year}}',
    displayName: 'Display name',
    email: 'Email',
    homeTable: 'Home table',
    homeTablePlaceholder: 'Where and when you usually play',
    saving: 'Saving…',
    save: 'Save changes',
    saved: 'Profile saved.',
  },
  password: {
    title: 'Change password',
    current: 'Current password',
    new: 'New password',
    confirm: 'Confirm new password',
    saving: 'Changing…',
    submit: 'Change password',
    saved: 'Password changed.',
  },
  appearance: {
    title: 'App appearance',
    note: "Pick a palette for the whole app. It's saved to your account.",
  },
  language: {
    title: 'Language',
    note: "Choose the interface language. It's saved to your account.",
  },
  characterSlots: {
    title: 'Character slots',
    counting: 'Counting your characters…',
    used: '{{used}} of {{max}} character slots used on this account.',
    ratio: '{{used}} / {{max}}',
  },
  dangerZone: {
    title: 'Danger zone',
    note: "Deleting your account removes every saved character. This can't be undone.",
    confirmPassword: 'Confirm with your password',
    deleting: 'Deleting…',
    deleteAccount: 'Delete my account',
    cancel: 'Cancel',
    confirmPrompt: 'Are you sure you want to delete your account?',
    confirmYes: 'Yes',
    confirmNo: 'No',
    trigger: 'Delete account',
  },
};
