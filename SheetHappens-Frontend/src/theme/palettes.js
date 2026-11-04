// The four interface palettes from the mock-up (design/maquette/html/sheet-happens.html,
// THEMES + applyTheme()) and their exact colour values, kept in one place so
// ThemeContext and SettingsPage read the same data instead of duplicating it.
//
// "parchment-day" is the palette src/styles/tokens.css already ships as the
// static :root default, so its tokens below are copied 1:1 from that file —
// switching to it is a no-op. The other three reuse the mock-up's hex values
// as-is. The mock-up aliases "sage" (the app's third, success/positive hue)
// to the same value as "gold" for every non-default palette, since neither
// Classic (red & gold) nor Arcane (purple & green) themes have a genuine
// third colour beyond the primary/secondary pair — only the shipped default
// has its own hand-picked sage green.

/**
 * Key of the theme used when the user hasn't picked one.
 *
 * @type {string}
 */
export const DEFAULT_THEME = 'parchment-day';

/**
 * Interface colour themes: key, display name, subtitle, preview swatches and the CSS custom properties they set.
 *
 * @type {Array<{key: string, name: string, sub: string, swatches: string[], tokens: Object<string, string>}>}
 */
export const THEMES = [
  {
    key: 'parchment-day',
    name: 'Parchment Day',
    sub: 'Classic — light, red & gold',
    swatches: ['#8A2430', '#A8801C'],
    tokens: {
      '--ink': '#f4ecd8',
      '--ink-2': '#fffcf3',
      '--ink-3': '#f1e4c4',
      '--line': '#d8c79c',
      '--line-soft': '#e4d7b8',
      '--ivory': '#2b1d12',
      '--paper': '#4a3b29',
      '--mist': '#8a7a5e',
      '--on-accent': '#fbf1e0',
      '--crimson': '#a8342a',
      '--crimson-bright': '#c7453a',
      '--crimson-dim': '#7c231b',
      '--crimson-rgb': '168, 52, 42',
      '--crimson-text': '#8a2420',
      '--gold': '#b5892b',
      '--gold-bright': '#d4a72c',
      '--gold-dim': '#8a6a16',
      '--gold-rgb': '181, 137, 43',
      '--gold-text': '#8a6a16',
      '--sage': '#4b6b4e',
      '--sage-bright': '#5c7a5e',
      '--sage-dim': '#37503a',
      '--sage-rgb': '75, 107, 78',
      '--sage-text': '#37503a',
      '--header-from': '#5c1a16',
      '--header-to': '#a8342a',
    },
  },
  {
    key: 'ink-crimson',
    name: 'Ink & Crimson',
    sub: 'Classic — dark, red & gold',
    swatches: ['#9C2B3A', '#C9A227'],
    tokens: {
      '--ink': '#12151d',
      '--ink-2': '#1b202b',
      '--ink-3': '#242b38',
      '--line': '#384154',
      '--line-soft': '#2e3648',
      '--ivory': '#f2ede0',
      '--paper': '#e2d7ba',
      '--mist': '#8b93a5',
      '--on-accent': '#12151d',
      '--crimson': '#9c2b3a',
      '--crimson-bright': '#c23a4d',
      '--crimson-dim': '#7a2029',
      '--crimson-rgb': '156, 43, 58',
      '--crimson-text': '#c23a4d',
      '--gold': '#c9a227',
      '--gold-bright': '#e4bd3d',
      '--gold-dim': '#a8801c',
      '--gold-rgb': '201, 162, 39',
      '--gold-text': '#e4bd3d',
      '--sage': '#c9a227',
      '--sage-bright': '#e4bd3d',
      '--sage-dim': '#a8801c',
      '--sage-rgb': '201, 162, 39',
      '--sage-text': '#e4bd3d',
      '--header-from': '#2a0c10',
      '--header-to': '#9c2b3a',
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
