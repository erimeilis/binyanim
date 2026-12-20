import { describe, expect, it, vi } from 'vitest';
import { REVEAL_EVENT, requestReveal, revealHref } from '../../src/client/reveal';

describe('reveal request', () => {
  it('carries the exact address the search selected', () => {
    const seen: (string | null)[] = [];
    const target = new EventTarget();
    target.addEventListener(REVEAL_EVENT, (e) => seen.push(revealHref(e)));
    vi.stubGlobal('window', target);
    try {
      requestReveal('/r/%D7%93%D7%91%D7%A8/piel/2-ledaber?form=past.1s');
    } finally {
      vi.unstubAllGlobals();
    }
    expect(seen).toEqual(['/r/%D7%93%D7%91%D7%A8/piel/2-ledaber?form=past.1s']);
  });
  it('reads nothing from an event without an address', () => {
    expect(revealHref(new Event(REVEAL_EVENT))).toBeNull();
  });
});
