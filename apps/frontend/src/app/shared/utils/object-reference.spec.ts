import { describe, expect, it } from 'vitest';
import { referencesTo, referenceTo } from './object-reference';

describe('referenceTo', () => {
  it('points at the object with the id', () => {
    expect(referenceTo('s1')).toEqual({ id: 's1' });
  });

  it('points at none where nothing was chosen', () => {
    expect(referenceTo(null)).toBeNull();
    expect(referenceTo('')).toBeNull();
  });
});

describe('referencesTo', () => {
  it('keeps the order of the ids', () => {
    expect(referencesTo(['b', 'a'])).toEqual([{ id: 'b' }, { id: 'a' }]);
  });
});
