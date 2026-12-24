import { describe, expect, it } from 'vitest';
import { FAMILIES, SHAPES, shapeById } from '../../content/shapes';
import { ringPath, wheelLayout, type WheelLabel } from '../../src/client/components/wheelLayout';
import type { ShapeCounts } from '../../src/shared/types';

/** The space a label takes: its Hebrew letters (points add no width) at 0.65 of the font size each, and 1.4 of it high for the points above and below. */
const box = (l: WheelLabel) => {
  const letters = shapeById(l.id)!.template.replace(/[^\u05D0-\u05EA]/g, '').length;
  const w = letters * l.size * 0.65;
  const h = l.size * 1.4;
  return { left: l.x - w / 2, right: l.x + w / 2, top: l.y - h / 2, bottom: l.y + h / 2 };
};
const corners = (l: WheelLabel) => {
  const b = box(l);
  return [[b.left, b.top], [b.right, b.top], [b.left, b.bottom], [b.right, b.bottom]] as const;
};
const overlapping = (labels: WheelLabel[]): string[] => {
  const hits: string[] = [];
  labels.forEach((a, i) =>
    labels.slice(i + 1).forEach((b) => {
      const [p, q] = [box(a), box(b)];
      if (p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom) hits.push(`${a.id}/${b.id}`);
    }),
  );
  return hits;
};
/** Where a point is: its distance from the centre and its angle clockwise from the top, taken near `around`. */
const polar = (x: number, y: number, side: number, around: number) => {
  const angle = (Math.atan2(x - side / 2, side / 2 - y) * 180) / Math.PI;
  return { radius: Math.hypot(x - side / 2, y - side / 2), angle: angle + 360 * Math.round((around - angle) / 360) };
};
const inFamilies = SHAPES.filter((s) => s.family !== null);
/** The site's word counts of 2026-12-24 for the larger shapes; every other shape has 10. */
const counts: ShapeCounts = Object.fromEntries(SHAPES.map((s) => [s.id, { words: 10, masculine: 0, masculineOt: 0 }]));
Object.assign(counts, Object.fromEntries(Object.entries({ qittul: 430, qetel: 323, qtila: 275, qatul: 235, haqtala: 178, miqtal: 169, hitqatlut: 122, qatil: 123, 'qotel-s': 102, mequttal: 87, qattal: 69, qatlan: 66, qatlut: 13 })
  .map(([id, words]) => [id, { words, masculine: 0, masculineOt: 0 }])));

describe('wheelLayout', () => {
  const side = 900;
  for (const [name, given] of [['without counts', undefined], ['with counts', counts]] as const) {
    describe(name, () => {
      const { sectors, labels, names, hub, band, inner, outer } = wheelLayout(side, given);
      it('gives a cell to each of the 26 shapes that have a family, and to no other', () => {
        expect(labels).toHaveLength(26);
        expect(labels.map((l) => l.id).sort()).toEqual(inFamilies.map((s) => s.id).sort());
      });
      it('covers the circle with the six families in order, the first centred on the top', () => {
        expect(sectors.map((s) => s.id)).toEqual(FAMILIES.map((f) => f.id));
        expect(sectors[0].from).toBeCloseTo(-sectors[0].to);
        sectors.forEach((s, i) => {
          expect(s.to).toBeGreaterThan(s.from);
          if (i > 0) expect(s.from).toBeCloseTo(sectors[i - 1].to);
        });
        expect(sectors.at(-1)!.to - sectors[0].from).toBeCloseTo(360);
      });
      it('sets the rings one after another from the hub: the family band, the typical patterns, the other patterns', () => {
        expect(hub).toBeLessThan(band[0]);
        expect(band[1]).toBeCloseTo(inner[0]);
        expect(inner[1]).toBeCloseTo(outer[0]);
        expect(outer[1]).toBeLessThanOrEqual(side / 2);
        for (const [r0, r1] of [band, inner, outer]) expect(r1).toBeGreaterThan(r0);
      });
      it("puts each shape's cell in its family's slice and in its ring", () => {
        for (const l of labels) {
          const shape = shapeById(l.id)!;
          const sector = sectors.find((s) => s.id === shape.family)!;
          expect(l.sector, l.id).toBe(shape.family);
          expect(l.ring, l.id).toBe(shape.ring);
          expect([l.r0, l.r1], l.id).toEqual([...(shape.ring === 'inner' ? inner : outer)]);
          expect(l.from, l.id).toBeGreaterThanOrEqual(sector.from - 1e-9);
          expect(l.to, l.id).toBeLessThanOrEqual(sector.to + 1e-9);
        }
      });
      it('fills a ring of a family with its cells side by side, in the order of the content', () => {
        for (const s of sectors) {
          for (const ring of ['inner', 'outer'] as const) {
            const cells = labels.filter((l) => l.sector === s.id && l.ring === ring);
            expect(cells.map((l) => l.id)).toEqual(SHAPES.filter((x) => x.family === s.id && x.ring === ring).map((x) => x.id));
            if (cells.length === 0) continue;
            expect(cells[0].from).toBeCloseTo(s.from);
            expect(cells.at(-1)!.to).toBeCloseTo(s.to);
            cells.forEach((c, i) => {
              if (i > 0) expect(c.from).toBeCloseTo(cells[i - 1].to);
            });
          }
        }
      });
      it('keeps every label, whole, inside its own cell', () => {
        for (const l of labels) {
          for (const [x, y] of corners(l)) {
            const p = polar(x, y, side, (l.from + l.to) / 2);
            expect(p.radius, l.id).toBeGreaterThan(l.r0);
            expect(p.radius, l.id).toBeLessThan(l.r1);
            expect(p.angle, l.id).toBeGreaterThan(l.from);
            expect(p.angle, l.id).toBeLessThan(l.to);
          }
        }
      });
      it('lets no two labels touch', () => {
        expect(overlapping(labels)).toEqual([]);
      });
      it('sets no label under 14 px', () => {
        for (const l of labels) expect(l.size, l.id).toBeGreaterThanOrEqual(14);
      });
      it("stands each family's name in the middle of its part of the band", () => {
        expect(names.map((n) => n.id)).toEqual(FAMILIES.map((f) => f.id));
        names.forEach((n, i) => {
          const p = polar(n.x, n.y, side, (sectors[i].from + sectors[i].to) / 2);
          expect(p.radius).toBeCloseTo((band[0] + band[1]) / 2);
          expect(p.angle).toBeCloseTo((sectors[i].from + sectors[i].to) / 2);
        });
      });
    });
  }
  it('gives every label one size without counts', () => {
    expect(new Set(wheelLayout(side).labels.map((l) => l.size)).size).toBe(1);
  });
  it('keeps every cell where it is when the counts arrive: only the sizes change', () => {
    const place = (l: WheelLabel) => ({ ...l, size: 0 });
    expect(wheelLayout(side, counts).labels.map(place)).toEqual(wheelLayout(side).labels.map(place));
  });
  it('grows a label with the number of words, up to a limit', () => {
    const size = Object.fromEntries(wheelLayout(side, counts).labels.map((l) => [l.id, l.size]));
    expect(size.qittul).toBeGreaterThan(size.qtila);
    expect(size.qtila).toBeGreaterThan(size.qatlut);
    expect(size.qittul).toBeLessThanOrEqual(34);
    // A shape the counts do not name (an older Worker) is as small as an empty one.
    const { qittul: _gone, ...partial } = counts;
    expect(wheelLayout(side, partial).labels.find((l) => l.id === 'qittul')!.size).toBe(size.maqtela);
  });
  it('never sets a pattern with more words smaller than one with fewer', () => {
    // Real counts spread wide: a cell too tight for its label would break the ranking the page promises.
    const spread: ShapeCounts = Object.fromEntries(inFamilies.map((s, i) => [s.id, { words: (i * 37) % 440, masculine: 0, masculineOt: 0 }]));
    for (const given of [counts, spread]) {
      const labels = wheelLayout(side, given).labels;
      for (const a of labels) for (const b of labels) {
        if (given[a.id].words > given[b.id].words) expect(a.size, `${a.id} over ${b.id}`).toBeGreaterThanOrEqual(b.size);
      }
    }
  });
  it('sets the narrow wheel\'s labels at one size, with counts or without', () => {
    for (const given of [undefined, counts]) expect(new Set(wheelLayout(360, given, 'inner').labels.map((l) => l.size)).size).toBe(1);
  });
  it('is the same on every call', () => {
    expect(wheelLayout(side, counts)).toEqual(wheelLayout(side, counts));
  });
  it('draws the inner ring alone for a narrow screen, out to the edge', () => {
    for (const given of [undefined, counts]) {
      const { labels, sectors, inner } = wheelLayout(360, given, 'inner');
      expect(labels.map((l) => l.id).sort()).toEqual(SHAPES.filter((s) => s.ring === 'inner').map((s) => s.id).sort());
      expect(sectors.map((s) => s.id)).toEqual(FAMILIES.map((f) => f.id));
      expect(sectors.at(-1)!.to - sectors[0].from).toBeCloseTo(360);
      expect(inner[1]).toBeLessThanOrEqual(180);
      expect(inner[1]).toBeGreaterThan(170);
      expect(overlapping(labels)).toEqual([]);
      for (const l of labels) {
        expect(l.size, l.id).toBeGreaterThanOrEqual(14);
        for (const [x, y] of corners(l)) {
          const p = polar(x, y, 360, (l.from + l.to) / 2);
          expect(p.radius, l.id).toBeGreaterThan(l.r0);
          expect(p.radius, l.id).toBeLessThan(l.r1);
          expect(p.angle, l.id).toBeGreaterThan(l.from);
          expect(p.angle, l.id).toBeLessThan(l.to);
        }
      }
    }
  });
});

describe('ringPath', () => {
  it('outlines a piece of a ring: out along the outer arc, back along the inner one', () => {
    // A quarter from the top to the right of a 200 px wheel, between the radii 50 and 100.
    expect(ringPath(200, [50, 100], 0, 90)).toBe('M 100 0 A 100 100 0 0 1 200 100 L 150 100 A 50 50 0 0 0 100 50 Z');
  });
  it('takes the long way round for more than half a circle', () => {
    expect(ringPath(200, [50, 100], 0, 270)).toContain('A 100 100 0 1 1');
  });
});
