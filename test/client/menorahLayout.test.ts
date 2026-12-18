import { describe, expect, it } from 'vitest';
import { menorahLayout } from '../../src/client/components/menorahLayout';

describe('menorahLayout', () => {
  const arms = menorahLayout(700);
  it('lists seven arms in menorah order', () => {
    expect(arms.map((a) => a.binyan)).toEqual(['nifal', 'pual', 'hufal', 'hitpael', 'hifil', 'piel', 'paal']);
  });
  it('pairs arcs and puts Hitpa\'el on the stem', () => {
    expect(arms.filter((a) => a.arc === 'outer').map((a) => a.binyan)).toEqual(['nifal', 'paal']);
    expect(arms.filter((a) => a.arc === 'middle').map((a) => a.binyan)).toEqual(['pual', 'piel']);
    expect(arms.filter((a) => a.arc === 'inner').map((a) => a.binyan)).toEqual(['hufal', 'hifil']);
    expect(arms.find((a) => a.binyan === 'hitpael')!.arc).toBe('stem');
  });
  it('spaces arms evenly with the stem in the middle', () => {
    const ys = arms.map((a) => a.y);
    const step = ys[1] - ys[0];
    expect(step).toBeGreaterThan(0);
    ys.slice(1).forEach((y, i) => expect(y - ys[i]).toBeCloseTo(step));
    expect(arms[3].y).toBeCloseTo(350);
    expect(ys[0]).toBeGreaterThan(0);
    expect(ys[6]).toBeLessThan(700);
  });
  it('assigns zones from arm order', () => {
    expect(arms.slice(0, 3).every((a) => a.zone === 'passive')).toBe(true);
    expect(arms.slice(4).every((a) => a.zone === 'active')).toBe(true);
  });
});

it('Hitpa\'el is the stem arm and keeps the zone the type allows', () => {
  const h = menorahLayout(700).find((a) => a.binyan === 'hitpael')!;
  expect(h.arc).toBe('stem');
  expect(['passive', 'active']).toContain(h.zone);
});
