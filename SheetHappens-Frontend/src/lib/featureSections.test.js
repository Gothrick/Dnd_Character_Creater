import { describe, expect, it } from 'vitest';
import { featureSections } from './featureSections';

describe('featureSections', () => {
  const features = [
    { name: 'Rage', description: 'Enter a rage.' },
    { name: 'Danger Sense', description: 'Advantage on Dexterity saves.' },
  ];
  // Only Rage has a French description; like translateReferenceValue, a
  // miss returns the value it was given (the feature name).
  const tr = (category, value) => {
    if (category === 'features') return value === 'Rage' ? 'Rage (fr)' : 'Sens du danger';
    return value === 'Rage' ? 'Entrer en rage.' : value;
  };

  it('titles each section with the translated name', () => {
    expect(featureSections(features, tr).map((section) => section.title)).toEqual(['Rage (fr)', 'Sens du danger']);
  });

  it('uses the translated description, or the English one when there is none', () => {
    expect(featureSections(features, tr).map((section) => section.text)).toEqual([
      'Entrer en rage.',
      'Advantage on Dexterity saves.',
    ]);
  });
});
