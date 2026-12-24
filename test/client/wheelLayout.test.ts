import { describe, expect, it } from 'vitest';
import { FAMILIES, SHAPES, shapeById } from '../../content/shapes';
import { wheelLayout, type WheelLabel } from '../../src/client/components/wheelLayout';
import type { ShapeCounts } from '../../src/shared/types';

/** The space a label takes: its Hebrew letters (points add no width) at 0.65 of the font size each, and 1.4 of it high for the points above and below. */
const box = (l: WheelLabel) => {
  const letters = shapeById(l.id)!.template.replace(/[^\u05D0-\u05EA]/g, '').length;
  const w = letters * l.size * 0.65;
  const h = l.size * 1.4;
  return { left: l.x - w / 2, right: l.x + w / 2, top: l.y - h / 2, bottom: l.y + h / 2 };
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
const fromCentre = (l: WheelLabel, side: number) => Math.hypot(l.x - side / 2, l.y - side / 2);
/** The site's word counts of 2026-12-24 for the larger shapes; every other shape has 10. */
const counts: ShapeCounts = Object.fromEntries(SHAPES.map((s) => [s.id, { words: 10, masculine: 0, masculineOt: 0 }]));
Object.assign(counts, Object.fromEntries(Object.entries({ qittul: 430, qetel: 323, qtila: 275, qatul: 235, haqtala: 178, miqtal: 169, hitqatlut: 122, qatil: 123, 'qotel-s': 102, mequttal: 87, qattal: 69, qatlan: 66, qatlut: 13 })
  .map(([id, words]) => [id, { words, masculine: 0, masculineOt: 0 }])));

describe('wheelLayout', () => {
  const side = 900;
  for (const [name, given] of [['without counts', undefined], ['with counts', counts]] as const) {
    describe(name, () => {
      const { sectors, labels } = wheelLayout(side, given);
      it('places all 58 shapes once', () => {
        expect(labels.map((l) => l.id).sort()).toEqual(SHAPES.map((s) => s.id).sort());
      });
      it('covers the circle with the six families in order, then the other patterns', () => {
        expect(sectors.map((s) => s.id)).toEqual([...FAMILIES.map((f) => f.id), 'other']);
        expect(sectors[0].from).toBeCloseTo(0);
        sectors.forEach((s, i) => {
          expect(s.to).toBeGreaterThan(s.from);
          expect(s.from).toBeCloseTo(i === 0 ? 0 : sectors[i - 1].to);
        });
        expect(sectors.at(-1)!.to).toBeCloseTo(360);
      });
      it("puts each shape in its family's sector and ring, the family-less in the other sector", () => {
        for (const l of labels) {
          const shape = shapeById(l.id)!;
          expect(l.sector, l.id).toBe(shape.family ?? 'other');
          expect(l.ring, l.id).toBe(shape.ring);
          // Clockwise from the top.
          const angle = (Math.atan2(l.x - side / 2, side / 2 - l.y) * 180) / Math.PI;
          const sector = sectors.find((s) => s.id === l.sector)!;
          expect((angle + 360) % 360, l.id).toBeGreaterThanOrEqual(sector.from);
          expect((angle + 360) % 360, l.id).toBeLessThanOrEqual(sector.to);
        }
      });
      it('keeps every inner label nearer the centre than every outer label of its sector', () => {
        for (const s of sectors) {
          const inner = labels.filter((l) => l.sector === s.id && l.ring === 'inner').map((l) => fromCentre(l, side));
          const outer = labels.filter((l) => l.sector === s.id && l.ring === 'outer').map((l) => fromCentre(l, side));
          if (inner.length && outer.length) expect(Math.max(...inner), s.id).toBeLessThan(Math.min(...outer));
        }
      });
      it('keeps every label inside the circle and clear of the centre', () => {
        for (const l of labels) {
          const b = box(l);
          for (const [x, y] of [[b.left, b.top], [b.right, b.top], [b.left, b.bottom], [b.right, b.bottom]]) {
            expect(Math.hypot(x - side / 2, y - side / 2), l.id).toBeLessThanOrEqual(side / 2);
          }
          // The centre holds ק־ט־ל.
          expect(fromCentre(l, side), l.id).toBeGreaterThan(side * 0.08);
        }
      });
      it('lets no two labels touch', () => {
        expect(overlapping(labels)).toEqual([]);
      });
      it('sets no label under 14 px', () => {
        for (const l of labels) expect(l.size, l.id).toBeGreaterThanOrEqual(14);
      });
    });
  }
  it('gives every label one size without counts', () => {
    expect(new Set(wheelLayout(side).labels.map((l) => l.size)).size).toBe(1);
  });
  it('grows a label with the number of words, up to a limit', () => {
    const size = Object.fromEntries(wheelLayout(side, counts).labels.map((l) => [l.id, l.size]));
    expect(size.qittul).toBeGreaterThan(size.qtila);
    expect(size.qtila).toBeGreaterThan(size.qatlut);
    expect(size.qittul).toBeLessThanOrEqual(34);
    // A shape the counts do not name (an older Worker) is as small as an empty one.
    const { qittul: _gone, ...partial } = counts;
    expect(wheelLayout(side, partial).labels.find((l) => l.id === 'qittul')!.size).toBe(size.mequla);
  });
  it('is the same on every call', () => {
    expect(wheelLayout(side, counts)).toEqual(wheelLayout(side, counts));
  });
  it('draws the inner ring alone for a narrow screen', () => {
    for (const given of [undefined, counts]) {
      const { labels, sectors } = wheelLayout(360, given, 'inner');
      expect(labels.map((l) => l.id).sort()).toEqual(SHAPES.filter((s) => s.ring === 'inner').map((s) => s.id).sort());
      expect(sectors.map((s) => s.id)).toEqual(FAMILIES.map((f) => f.id));
      expect(sectors.at(-1)!.to).toBeCloseTo(360);
      expect(overlapping(labels)).toEqual([]);
      for (const l of labels) {
        expect(l.size, l.id).toBeGreaterThanOrEqual(14);
        const b = box(l);
        expect(Math.max(Math.hypot(b.left - 180, b.top - 180), Math.hypot(b.right - 180, b.bottom - 180), Math.hypot(b.left - 180, b.bottom - 180), Math.hypot(b.right - 180, b.top - 180)), l.id).toBeLessThanOrEqual(180);
      }
    }
  });
});
