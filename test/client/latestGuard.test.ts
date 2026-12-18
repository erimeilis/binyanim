import { describe, expect, it } from 'vitest';
import { createLatestGuard } from '../../src/client/latestGuard';

describe('createLatestGuard', () => {
  it('only the last issued id is latest', () => {
    const g = createLatestGuard();
    const a = g.next();
    expect(g.isLatest(a)).toBe(true);
    const b = g.next();
    expect(g.isLatest(a)).toBe(false);
    expect(g.isLatest(b)).toBe(true);
  });
  it('cancel() makes earlier ids non-latest', () => {
    const g = createLatestGuard();
    const a = g.next();
    g.cancel();
    expect(g.isLatest(a)).toBe(false);
    expect(g.isLatest(g.next())).toBe(true);
  });
});
