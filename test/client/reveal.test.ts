import { afterEach, describe, expect, it, vi } from 'vitest';
import { REVEAL_EVENT, dropReveal, pendingReveal, requestReveal, scrollsAway, scrollToShow } from '../../src/client/reveal';

describe('reveal request', () => {
  afterEach(() => {
    dropReveal();
    vi.unstubAllGlobals();
  });
  it('keeps the exact address the search selected, and wakes the page on screen', () => {
    const seen: (string | null)[] = [];
    const target = new EventTarget();
    target.addEventListener(REVEAL_EVENT, () => seen.push(pendingReveal()));
    vi.stubGlobal('window', target);
    requestReveal('/r/%D7%93%D7%91%D7%A8/piel/2-ledaber?form=past.1s');
    expect(seen).toEqual(['/r/%D7%93%D7%91%D7%A8/piel/2-ledaber?form=past.1s']);
    expect(pendingReveal()).toBe(seen[0]); // still there for a root page that has yet to load
  });
  it('is gone once dropped', () => {
    vi.stubGlobal('window', new EventTarget());
    requestReveal('/r/x');
    dropReveal();
    expect(pendingReveal()).toBeNull();
  });
});

describe('scrollToShow', () => {
  it.each([
    ['visible already', 100, 500, 0],
    ['breakdown below the window', 400, 1000, 200],
    ['form under the header', 20, 300, -52],
    ['taller than the window: starts at its top', 300, 1200, 228],
  ])('%s', (_, top, bottom, by) => {
    expect(scrollToShow(top, bottom, 72, 800)).toBe(by);
  });
});

describe('scrollsAway', () => {
  it.each([
    ['still visible', 300, 340, 100, false],
    ['under the header', 100, 140, 400, true],
    ['below the window', 600, 640, -400, true],
  ])('%s', (_, top, bottom, by, away) => {
    expect(scrollsAway(top, bottom, by, 72, 800)).toBe(away);
  });
});
