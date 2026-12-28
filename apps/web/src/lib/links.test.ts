import { describe, expect, it } from 'vitest';
import { docsUrl } from './links.ts';

describe('the API reference link', () => {
  it('sends the API reference to the server, or to the static copy on Pages', () => {
    expect(docsUrl('http://localhost:6800/', false, '/')).toBe('http://localhost:6800/docs');
    expect(docsUrl('https://example.test/api', false, '/')).toBe('https://example.test/api/docs');
    expect(docsUrl('https://spxis.github.io/rest-in-pieces/api', true, '/rest-in-pieces/')).toBe(
      '/rest-in-pieces/api/docs/',
    );
  });
});
