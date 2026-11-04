// Turns class features or racial traits into DndTooltip `sections` — one
// titled entry per feature — so their names get the tooltips' accent color
// instead of blending into a plain-text list.

/**
 * @param {Array<{ name: string, description: string }>} features
 * @param {(category: string, value: string) => string} tr - reference-data
 *   translator from useLanguage().
 * @returns {{ title: string, text: string }[]}
 */
export function featureSections(features, tr) {
  return features.map((feature) => {
    // featureDescriptions is keyed by feature name and falls back to that
    // name when there's no translation, so a miss means "use the English".
    const translated = tr('featureDescriptions', feature.name);
    return {
      title: tr('features', feature.name),
      text: translated === feature.name ? feature.description : translated,
    };
  });
}
