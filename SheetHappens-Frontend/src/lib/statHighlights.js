// Matching between a feature's `affected_stats` (from the backend — see
// FeatureAffectedStatsSeeder for the key vocabulary) and the stat keys a
// sheet element carries, so hovering a feature can highlight what it changes.

// Group keys that cover every element whose key starts with the prefix.
const GROUP_PREFIXES = {
  abilities: 'ability:',
  saving_throws: 'saving_throw:',
};

/**
 * Whether a sheet element is affected by the currently highlighted stats.
 * @param {string[]} elementKeys - the element's own stat keys, e.g.
 *   ["skill:Stealth", "skills:expertise"].
 * @param {string[]} highlightedStats - the hovered feature's affected_stats.
 * @returns {boolean}
 */
export function isStatHighlighted(elementKeys, highlightedStats) {
  return highlightedStats.some(
    (stat) =>
      elementKeys.includes(stat) ||
      (GROUP_PREFIXES[stat] !== undefined && elementKeys.some((key) => key.startsWith(GROUP_PREFIXES[stat]))),
  );
}

/**
 * Human-readable label for a stat key, for the feature tooltip's
 * "Affects" chips.
 * @param {string} stat - e.g. "saving_throw:Dexterity" or "armor_class".
 * @param {(key: string, params?: object) => string} t
 * @param {(category: string, value: string) => string} tr
 * @returns {string}
 */
export function statLabel(stat, t, tr) {
  const [kind, name] = stat.split(':');
  if (kind === 'ability' && name) return tr('abilities', name);
  if (kind === 'saving_throw' && name) return t('characterSheet.stats.save', { ability: tr('abilities', name) });
  if (kind === 'skill' && name) return tr('skills', name);
  return t(`characterSheet.stats.${stat}`);
}
