import { describe, expect, it } from 'vitest';
import english from '../../../../public/i18n/en.json';
import polish from '../../../../public/i18n/pl.json';

type Catalogue = Record<string, unknown>;

/** Every key of a catalogue, nested keys joined by dots, as the templates name them. */
function keysOf(catalogue: Catalogue, prefix = ''): string[] {
  return Object.entries(catalogue).flatMap(([key, value]) =>
    value !== null && typeof value === 'object' && !Array.isArray(value)
      ? keysOf(value as Catalogue, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

describe('the interface catalogues', () => {
  it('have the same keys in every language, since a missing one is shown as the key', () => {
    const englishKeys = keysOf(english).sort();
    const polishKeys = keysOf(polish).sort();
    expect(polishKeys.filter(key => !englishKeys.includes(key))).toEqual([]);
    expect(englishKeys.filter(key => !polishKeys.includes(key))).toEqual([]);
  });
});
