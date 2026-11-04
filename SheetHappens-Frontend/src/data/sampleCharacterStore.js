// Hands the randomly-generated sample trio from PreviewCharactersPage off to
// PreviewCharacterSheetPage. sessionStorage (not plain component state) so a
// hard refresh on the sheet route still shows the character that was picked,
// while a fresh tab/visit starts from a clean random trio.
const STORAGE_KEY = 'sheethappens_sample_trio';

/**
 * Saves the sample characters in sessionStorage. Fails silently if storage is unavailable.
 *
 * @param {object[]} trio - The generated sample characters.
 * @returns {void}
 */
export function saveSampleTrio(trio) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(trio));
  } catch {
    // Storage unavailable (private browsing, etc.) — the sheet page falls
    // back to generating a fresh sample if this didn't persist.
  }
}

/**
 * Loads the sample characters saved by {@link saveSampleTrio}.
 *
 * @returns {object[]|null} The saved characters, or null if none are stored or storage is unavailable.
 */
export function loadSampleTrio() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
