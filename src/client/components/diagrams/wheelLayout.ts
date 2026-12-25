import { found } from '@/src/shared/found';
import { FAMILIES, SHAPES, shapeById, type Family, type Ring, type Shape } from '@/content/shapes';
import type { ShapeCounts } from '@/src/shared/types';

/** One pattern's cell of the ring table: a piece of a ring, with its label at (x, y). */
export interface WheelLabel {
  id: string;
  sector: Family;
  ring: Ring;
  /** The cell: angles clockwise from the top, radii from the centre. */
  from: number;
  to: number;
  r0: number;
  r1: number;
  x: number;
  y: number;
  size: number;
}
interface WheelSector { id: Family; from: number; to: number }
/** A ring's inner and outer radius. */
type Band = readonly [number, number];

interface Point { x: number; y: number }

function wheelPoint(side: number, radius: number, angle: number): Point {
  const radians = angle * Math.PI / 180;
  return { x: side / 2 + radius * Math.sin(radians), y: side / 2 - radius * Math.cos(radians) };
}

/** The width of a template at a font size: its Hebrew letters at 0.65 of the size each; the points add none. */
function labelWidth(template: string, size: number): number {
  return template.replace(/[^\u05D0-\u05EA]/g, '').length * size * 0.65;
}

/** The outline of a piece of a ring, for an SVG path. */
export function ringPath(side: number, [r0, r1]: Band, from: number, to: number): string {
  const [a, b, c, d] = [wheelPoint(side, r1, from), wheelPoint(side, r1, to), wheelPoint(side, r0, to), wheelPoint(side, r0, from)];
  const large = to - from > 180 ? 1 : 0;
  const at = ({ x, y }: Point) => [x, y].map((v) => Math.round(v * 100) / 100).join(' ');
  return `M ${at(a)} A ${r1} ${r1} 0 ${large} 1 ${at(b)} L ${at(c)} A ${r0} ${r0} 0 ${large} 0 ${at(d)} Z`;
}

/** The rings a wheel shows: the narrow one has the inner alone. */
export type Rings = 'both' | 'inner';

/** Room left free on each side of a label inside its cell. */
const MARGIN = 7;

/** Where the parts of the wheel are, as shares of its side: the hub, the band of family names, and the rings of cells. */
const RADII: Record<Rings, { hub: number; band: Band; inner: Band; outer: Band }> = {
  both: { hub: 0.075, band: [0.083, 0.178], inner: [0.178, 0.325], outer: [0.325, 0.495] },
  inner: { hub: 0.1, band: [0.11, 0.23], inner: [0.23, 0.495], outer: [0.325, 0.495] },
};
/** The largest and the smallest label, and the size of all of them until the words are counted. */
const SIZE = { limit: { both: 26, inner: 16 }, least: 16, floor: 14, uncounted: 19 };

interface Slice extends WheelSector { shapes: Record<Ring, readonly Shape[]> }

/** Each family's slice, as wide as it has patterns in its fullest ring; the first family is centred on the top. */
function slicesOf(rings: Rings): Slice[] {
  const families = FAMILIES.map(({ id }) => {
    const inRing = (ring: Ring) => SHAPES.filter((shape) => shape.family === id && shape.ring === ring);
    const shapes = { inner: inRing('inner'), outer: rings === 'inner' ? [] : inRing('outer') };
    return { id, shapes, units: Math.max(shapes.inner.length, shapes.outer.length, 2) };
  });
  const unitsOf = (list: typeof families) => list.reduce((sum, { units }) => sum + units, 0);
  const unit = 360 / unitsOf(families);
  const start = -(families[0]?.units ?? 0) / 2;
  return families.map(({ id, shapes, units }, i) => {
    const from = (start + unitsOf(families.slice(0, i))) * unit;
    return { id, shapes, from, to: from + units * unit };
  });
}

type Cell = Omit<WheelLabel, 'size'>;

/** The cells of a family's patterns in one ring, side by side over the whole slice. */
function cellsOf(side: number, { id: sector, from, to, shapes }: Slice, ring: Ring, [r0, r1]: Band): Cell[] {
  const width = (to - from) / shapes[ring].length;
  return shapes[ring].map(({ id }, i) => {
    const [start, end] = [from + width * i, from + width * (i + 1)];
    return { id, sector, ring, from: start, to: end, r0, r1, ...wheelPoint(side, (r0 + r1) / 2, (start + end) / 2) };
  });
}

/** The largest size at which a cell's label fits. The label is level, so its room is the chord of the cell where it stands. */
function fittingSize({ id, from, to, r0, r1 }: Cell): number {
  const chord = (r0 + r1) * Math.sin(Math.min(to - from, 180) * Math.PI / 360);
  return (chord - 2 * MARGIN) / labelWidth(found(shapeById(id), id).template, 1);
}

/**
 * What a pattern's number of words weighs in its size, by the logarithm: a pattern with 400 words is not forty times a
 * pattern with 10. Ten words or fewer weigh nothing.
 */
const weight = (words: number): number => Math.log1p(Math.max(0, words - 10) / 10);

/** The label sizes: from the least one for ten words or fewer up to the limit for the wheel's fullest pattern. */
function sizesOf(cells: readonly Cell[], rings: Rings, counts?: ShapeCounts): (id: string) => number {
  // The tightest cell sets one limit for every label, so a size always ranks the same way.
  const maximum = Math.max(SIZE.floor, Math.min(SIZE.limit[rings], ...cells.map(fittingSize)));
  // The narrow wheel has too little room for sizes to tell the patterns apart: its labels have one size.
  if (rings === 'inner') return () => maximum;
  if (!counts) return () => Math.min(maximum, SIZE.uncounted);
  const least = Math.min(SIZE.least, maximum);
  const weightOf = (id: string) => weight(counts[id]?.words ?? 0);
  const fullest = Math.max(weight(11), ...cells.map(({ id }) => weightOf(id)));
  return (id) => least + (maximum - least) * weightOf(id) / fullest;
}

/**
 * The wheel as a ring table. From the centre: the hub with the root, a band that names each family, a ring with one
 * cell per typical pattern, and (with both rings) a ring with one cell per other pattern of the family. Every cell has
 * room for its label. The patterns without a family are not in the wheel.
 */
export function wheelLayout(side: number, counts?: ShapeCounts, rings: Rings = 'both') {
  const radii = RADII[rings];
  const scaled = ([r0, r1]: Band): Band => [side * r0, side * r1];
  const [band, inner, outer] = [scaled(radii.band), scaled(radii.inner), scaled(radii.outer)];
  const slices = slicesOf(rings);
  const sectors: WheelSector[] = slices.map(({ id, from, to }) => ({ id, from, to }));
  const cells = slices.flatMap((slice) => [...cellsOf(side, slice, 'inner', inner), ...cellsOf(side, slice, 'outer', outer)]);
  const sizeOf = sizesOf(cells, rings, counts);
  return {
    sectors,
    labels: cells.map((cell): WheelLabel => ({ ...cell, size: sizeOf(cell.id) })),
    names: sectors.map(({ id, from, to }) => ({ id, ...wheelPoint(side, (band[0] + band[1]) / 2, (from + to) / 2) })),
    hub: side * radii.hub, band, inner, outer,
  };
}
