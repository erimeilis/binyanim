import { FAMILIES, SHAPES } from '../../../content/shapes';
import type { Family } from '../../../content/shapes';
import type { ShapeCounts } from '../../shared/types';

/** One pattern's cell of the ring table: a piece of a ring, with its label at (x, y). */
export interface WheelLabel {
  id: string;
  sector: Family;
  ring: 'inner' | 'outer';
  /** The cell: angles clockwise from the top, radii from the centre. */
  from: number;
  to: number;
  r0: number;
  r1: number;
  x: number;
  y: number;
  size: number;
}
export interface WheelSector { id: Family; from: number; to: number }
/** A ring's inner and outer radius. */
export type Band = readonly [number, number];

interface Point { x: number; y: number }

export function wheelPoint(side: number, radius: number, angle: number): Point {
  const radians = angle * Math.PI / 180;
  return { x: side / 2 + radius * Math.sin(radians), y: side / 2 - radius * Math.cos(radians) };
}

/** The width of a template at a font size: its Hebrew letters at 0.65 of the size each; the points add none. */
export function labelWidth(template: string, size: number): number {
  return template.replace(/[^\u05D0-\u05EA]/g, '').length * size * 0.65;
}

/** The outline of a piece of a ring, for an SVG path. */
export function ringPath(side: number, [r0, r1]: Band, from: number, to: number): string {
  const [a, b, c, d] = [wheelPoint(side, r1, from), wheelPoint(side, r1, to), wheelPoint(side, r0, to), wheelPoint(side, r0, from)];
  const large = to - from > 180 ? 1 : 0;
  const n = (v: number) => Math.round(v * 100) / 100;
  return `M ${n(a.x)} ${n(a.y)} A ${r1} ${r1} 0 ${large} 1 ${n(b.x)} ${n(b.y)} L ${n(c.x)} ${n(c.y)} A ${r0} ${r0} 0 ${large} 0 ${n(d.x)} ${n(d.y)} Z`;
}

/** Room left free on each side of a label inside its cell. */
const MARGIN = 7;

/**
 * The wheel as a ring table. From the centre: the hub with the root, a band that names each family, a ring with one
 * cell per typical pattern, and (with both rings) a ring with one cell per other pattern of the family. A family's
 * slice is as wide as it has patterns in its fullest ring, so every cell has room for its label; the first family is
 * centred on the top. The patterns without a family are not in the wheel.
 */
export function wheelLayout(side: number, counts?: ShapeCounts, rings: 'both' | 'inner' = 'both') {
  const compact = rings === 'inner';
  const hub = side * (compact ? 0.1 : 0.075);
  const band: Band = compact ? [side * 0.11, side * 0.23] : [side * 0.083, side * 0.178];
  const inner: Band = compact ? [side * 0.23, side * 0.495] : [side * 0.178, side * 0.325];
  const outer: Band = [side * 0.325, side * 0.495];

  const families = FAMILIES.map(({ id }) => {
    const of = (ring: 'inner' | 'outer') => SHAPES.filter((shape) => shape.family === id && shape.ring === ring);
    const typical = of('inner');
    const common = compact ? [] : of('outer');
    return { id, typical, common, units: Math.max(typical.length, common.length, 2) };
  });
  const unit = 360 / families.reduce((sum, family) => sum + family.units, 0);

  // The largest size that fits the tightest cell: one limit for every label, so a size always ranks the same way.
  let tightest = Infinity;
  const sectors: WheelSector[] = [];
  const labels: WheelLabel[] = [];
  let from = -families[0].units * unit / 2;
  for (const family of families) {
    const to = from + family.units * unit;
    sectors.push({ id: family.id, from, to });
    for (const [ring, shapes, [r0, r1]] of [['inner', family.typical, inner], ['outer', family.common, outer]] as const) {
      shapes.forEach((shape, index) => {
        const start = from + (to - from) * index / shapes.length;
        const end = from + (to - from) * (index + 1) / shapes.length;
        const radius = (r0 + r1) / 2;
        // The label is level, so the room it has is the chord of its cell where the label stands.
        const room = 2 * radius * Math.sin(Math.min(end - start, 180) * Math.PI / 360) - 2 * MARGIN;
        tightest = Math.min(tightest, room / labelWidth(shape.template, 1));
        labels.push({
          id: shape.id, sector: family.id, ring, from: start, to: end, r0, r1,
          ...wheelPoint(side, radius, (start + end) / 2),
          size: 0,
        });
      });
    }
    from = to;
  }
  // The narrow wheel has too little room for sizes to tell the patterns apart: its labels have one size.
  const maximum = Math.max(14, Math.min(compact ? 16 : 26, tightest));
  const least = Math.min(16, maximum);
  // From the least size for ten words or fewer up to the limit for the wheel's fullest pattern, by the logarithm:
  // a pattern with 400 words is not forty times a pattern with 10.
  const weight = (words: number) => Math.log1p(Math.max(0, words - 10) / 10);
  const fullest = Math.max(weight(11), ...labels.map((label) => weight(counts?.[label.id]?.words ?? 0)));
  for (const label of labels) {
    label.size = compact ? maximum
      : counts ? least + (maximum - least) * weight(counts[label.id]?.words ?? 0) / fullest
      : Math.min(maximum, 19);
  }
  const names = sectors.map((sector) => ({ id: sector.id, ...wheelPoint(side, (band[0] + band[1]) / 2, (sector.from + sector.to) / 2) }));
  return { sectors, labels, names, hub, band, inner, outer };
}
