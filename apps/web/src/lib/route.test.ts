import { describe, expect, it } from 'vitest';
import { isSetupHash, tabFor } from './route.ts';

describe('which tab an address asks for', () => {
  it('opens the examples from a folder or from a query', () => {
    expect(tabFor('/rest-in-pieces/use-cases/', '', '')).toBe('examples');
    expect(tabFor('/rest-in-pieces/use-cases', '', '')).toBe('examples');
    expect(tabFor('/', '?view=use-cases', '')).toBe('examples');
    expect(tabFor('/', '?lang=ja&view=use-cases', '')).toBe('examples');
  });

  it('opens the examples at one use case, wherever it is asked for', () => {
    expect(tabFor('/rest-in-pieces/use-cases/', '', '#sign-in')).toBe('examples');
    expect(tabFor('/', '?view=use-cases', '#seed-database')).toBe('examples');
    expect(tabFor('/rest-in-pieces/', '', '#sign-in')).toBe('examples');
  });

  it('leaves the playground open for everything else', () => {
    expect(tabFor('/', '', '')).toBeNull();
    expect(tabFor('/rest-in-pieces/', '', '')).toBeNull();
    expect(tabFor('/', '?view=other', '')).toBeNull();
    expect(tabFor('/use-cases/extra', '', '')).toBeNull();
    expect(tabFor('/', '', '#something')).toBeNull();
  });

  it('opens the playground for a shared setup, and never takes a tab for one', () => {
    expect(isSetupHash('#endpoint=users&limit=5')).toBe(true);
    expect(tabFor('/', '', '#endpoint=users&limit=5')).toBe('try');
    expect(tabFor('/rest-in-pieces/use-cases/', '', '#endpoint=users')).toBe('try');
    for (const tab of ['#try', '#examples', '#more', '#use']) {
      expect(isSetupHash(tab)).toBe(false);
      expect(tabFor('/rest-in-pieces/use-cases/', '', tab)).toBeNull();
    }
  });
});
