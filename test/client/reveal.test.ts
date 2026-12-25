import { describe, expect, it } from 'vitest';
import { scrollsAway, scrollToShow } from '@/src/client/reveal';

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
