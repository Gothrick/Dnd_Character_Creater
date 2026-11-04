// Merges every namespace's dictionary into the one object translate() reads
// from. Adding a page's strings means adding a new namespace file and one
// import + entry here — nothing else in the translation system changes.
import characterSheet from './characterSheet';
import common from './common';
import dashboard from './dashboard';
import editCharacter from './editCharacter';
import landing from './landing';
import login from './login';
import nav from './nav';
import previewCharacters from './previewCharacters';
import previewCharacterSheet from './previewCharacterSheet';
import rules from './rules';
import settings from './settings';
import signup from './signup';
import weapon from './weapon';
import wizard from './wizard';

/**
 * Full English dictionary: every namespace, merged into the object translate() reads.
 *
 * @type {object}
 */
export default { characterSheet, common, dashboard, editCharacter, landing, login, nav, previewCharacters, previewCharacterSheet, rules, settings, signup, weapon, wizard };
