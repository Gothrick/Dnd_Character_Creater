// The four interface palettes and their exact colour values, kept in one
// place so ThemeContext and SettingsPage read the same data instead of
// duplicating it.
//
// The two "Nordic" palettes carry the app's main look: near-black stone
// with silver and pewter metalwork ("ink-crimson", the default, mirrored
// as the static :root fallback in src/styles/tokens.css) and its light
// twin, aged vellum with iron ink ("parchment-day"). In both, the "gold"
// token family is the metal accent (silver on dark, iron on light) and
// "crimson" is a sparing blood-red for primary emphasis and danger. The
// two Arcane palettes keep their purple & green values; the mock-up
// aliases their "sage" to "gold" since they have no third hue.

/**
 * Key of the theme used when the user hasn't picked one.
 *
 * @type {string}
 */
export const DEFAULT_THEME = 'ink-crimson';

/**
 * Interface colour themes: key, display name, subtitle, preview swatches and the CSS custom properties they set.
 *
 * @type {Array<{key: string, name: string, sub: string, swatches: string[], tokens: Object<string, string>}>}
 */
export const THEMES = [
  {
    key: 'parchment-day',
    name: 'Parchment Day',
    sub: 'Nordic — light, vellum & iron',
    swatches: ['#A8342A', '#4A4D52'],
    tokens: {
      '--ink': '#e6dfcc',
      '--ink-2': '#f1ecdf',
      '--ink-3': '#d9cfb6',
      '--line': '#827863',
      '--line-soft': '#cbc0a5',
      '--ivory': '#1c1a16',
      '--paper': '#37332b',
      '--mist': '#5c5547',
      '--on-accent': '#f1ecdf',
      '--crimson': '#a8342a',
      '--crimson-bright': '#96302a',
      '--crimson-dim': '#561616',
      '--crimson-rgb': '168, 52, 42',
      '--crimson-text': '#7a2020',
      '--gold': '#4a4d52',
      '--gold-bright': '#6b6f76',
      '--gold-dim': '#2f3236',
      '--gold-rgb': '74, 77, 82',
      '--gold-text': '#3b3e43',
      '--sage': '#3f5a4a',
      '--sage-bright': '#4f6e5b',
      '--sage-dim': '#2c4034',
      '--sage-rgb': '63, 90, 74',
      '--sage-text': '#2f4a3b',
      '--header-from': '#0e0f11',
      '--header-to': '#1b1d20',
    },
  },
  {
    key: 'ink-crimson',
    name: 'Ink & Crimson',
    sub: 'Nordic — dark, steel & crimson',
    swatches: ['#C9CDD3', '#9C2B3A'],
    tokens: {
      '--ink': '#0c0d0f',
      '--ink-2': '#141619',
      '--ink-3': '#1d2024',
      '--line': '#5b6068',
      '--line-soft': '#2b2e33',
      '--ivory': '#ecebe7',
      '--paper': '#cbc8c1',
      '--mist': '#a29e96',
      '--on-accent': '#0c0d0f',
      '--crimson': '#9c2b3a',
      '--crimson-bright': '#b23a36',
      '--crimson-dim': '#5e1b1b',
      '--crimson-rgb': '156, 43, 58',
      '--crimson-text': '#e0726a',
      '--gold': '#b9bdc4',
      '--gold-bright': '#e6e8eb',
      '--gold-dim': '#7c818a',
      '--gold-rgb': '185, 189, 196',
      '--gold-text': '#d2d5da',
      '--sage': '#7f9aa6',
      '--sage-bright': '#9fb8c2',
      '--sage-dim': '#4f6670',
      '--sage-rgb': '127, 154, 166',
      '--sage-text': '#a9c0ca',
      '--header-from': '#08090a',
      '--header-to': '#131518',
    },
  },
  {
    key: 'moonlit-grove',
    name: 'Moonlit Grove',
    sub: 'Arcane — light, purple & green',
    swatches: ['#6D3FD1', '#1F7D5E'],
    tokens: {
      '--ink': '#f3eef9',
      '--ink-2': '#e8dff2',
      '--ink-3': '#dccfe9',
      '--line': '#c2b0d6',
      '--line-soft': '#d4c4e4',
      '--ivory': '#1c1526',
      '--paper': '#3c2f52',
      '--mist': '#6f6480',
      '--on-accent': '#f3eef9',
      '--crimson': '#6d3fd1',
      '--crimson-bright': '#8257de',
      '--crimson-dim': '#55279e',
      '--crimson-rgb': '109, 63, 209',
      '--crimson-text': '#55279e',
      '--gold': '#1f7d5e',
      '--gold-bright': '#279973',
      '--gold-dim': '#166247',
      '--gold-rgb': '31, 125, 94',
      '--gold-text': '#166247',
      '--sage': '#1f7d5e',
      '--sage-bright': '#279973',
      '--sage-dim': '#166247',
      '--sage-rgb': '31, 125, 94',
      '--sage-text': '#166247',
      '--header-from': '#241638',
      '--header-to': '#6d3fd1',
    },
  },
  {
    key: 'arcane-night',
    name: 'Arcane Night',
    sub: 'Arcane — dark, purple & green',
    swatches: ['#8B5CF6', '#2F9E7A'],
    tokens: {
      '--ink': '#14101f',
      '--ink-2': '#1e1830',
      '--ink-3': '#291f3f',
      '--line': '#423655',
      '--line-soft': '#362c4a',
      '--ivory': '#f1ecfb',
      '--paper': '#d3c7ea',
      '--mist': '#9089a8',
      '--on-accent': '#150e28',
      '--crimson': '#8b5cf6',
      '--crimson-bright': '#a97ff5',
      '--crimson-dim': '#6d3fd1',
      '--crimson-rgb': '139, 92, 246',
      '--crimson-text': '#a97ff5',
      '--gold': '#2f9e7a',
      '--gold-bright': '#3dbd93',
      '--gold-dim': '#1f7d5e',
      '--gold-rgb': '47, 158, 122',
      '--gold-text': '#3dbd93',
      '--sage': '#2f9e7a',
      '--sage-bright': '#3dbd93',
      '--sage-dim': '#1f7d5e',
      '--sage-rgb': '47, 158, 122',
      '--sage-text': '#3dbd93',
      '--header-from': '#1b1330',
      '--header-to': '#8b5cf6',
    },
  },
];

/**
 * Set every design-token custom property on the document root to the given
 * palette's values (falls back to the default palette for an unknown key).
 * @param {string} themeKey
 */
export function applyTheme(themeKey) {
  const theme = THEMES.find((candidate) => candidate.key === themeKey) ?? THEMES.find((candidate) => candidate.key === DEFAULT_THEME);
  const root = document.documentElement.style;
  for (const [cssVariable, value] of Object.entries(theme.tokens)) {
    root.setProperty(cssVariable, value);
  }
}
