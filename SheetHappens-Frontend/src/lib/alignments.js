// The nine PHB alignments, shared by the creation wizard's Details step and
// the edit page. `value` is what's stored and sent to the API — a canonical
// English string whatever the UI language; `key` picks the translated label
// under `wizard.details.alignments`.
/**
 * The nine PHB alignments: `key` is the translation key, `value` the English string sent to the API.
 *
 * @type {Array<{key: string, value: string}>}
 */
export const ALIGNMENTS = [
  { key: 'lawfulGood', value: 'Lawful Good' },
  { key: 'neutralGood', value: 'Neutral Good' },
  { key: 'chaoticGood', value: 'Chaotic Good' },
  { key: 'lawfulNeutral', value: 'Lawful Neutral' },
  { key: 'trueNeutral', value: 'True Neutral' },
  { key: 'chaoticNeutral', value: 'Chaotic Neutral' },
  { key: 'lawfulEvil', value: 'Lawful Evil' },
  { key: 'neutralEvil', value: 'Neutral Evil' },
  { key: 'chaoticEvil', value: 'Chaotic Evil' },
];
