import { describe, expect, it } from 'vitest';
import { splitLinks } from './text-links';

describe('splitLinks', () => {
  it('finds web and email addresses', () => {
    expect(splitLinks('See https://a.test/x?y=1, or write to me@a.test.')).toEqual([
      { kind: 'text', text: 'See ', at: 0 },
      { kind: 'url', url: 'https://a.test/x?y=1', at: 4 },
      { kind: 'text', text: ', or write to ', at: 24 },
      { kind: 'email', email: 'me@a.test', at: 38 },
      { kind: 'text', text: '.', at: 47 },
    ]);
  });

  it('keeps a bracket the address opened, and leaves out one of the sentence', () => {
    const urls = splitLinks('(https://a.test/b_(c)) (https://a.test)').flatMap(part =>
      part.kind === 'url' ? [part.url] : [],
    );

    expect(urls).toEqual(['https://a.test/b_(c)', 'https://a.test']);
  });

  it('makes no link of another scheme', () => {
    expect(splitLinks('javascript:alert(1)')).toEqual([{ kind: 'text', text: 'javascript:alert(1)', at: 0 }]);
  });
});
