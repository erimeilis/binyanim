import { FAMILIES, SHAPES } from '../../../content/shapes';
import type { Family } from '../../../content/shapes';
import type { ShapeCounts } from '../../shared/types';

export type SectorId = Family | 'other';
export interface WheelLabel {
  id: string;
  sector: SectorId;
  ring: 'inner' | 'outer';
  x: number;
  y: number;
  size: number;
}
export interface WheelSector { id: SectorId; from: number; to: number }

interface Point { x: number; y: number }
interface Box extends Point { halfWidth: number; halfHeight: number }

export function wheelPoint(side: number, radius: number, angle: number): Point {
  const radians = angle * Math.PI / 180;
  return { x: side / 2 + radius * Math.sin(radians), y: side / 2 - radius * Math.cos(radians) };
}

export function labelWidth(template: string, size: number): number {
  return template.replace(/[^\u05D0-\u05EA]/g, '').length * size * 0.65;
}

function intersects(a: Box, b: Box): boolean {
  return Math.abs(a.x - b.x) < a.halfWidth + b.halfWidth &&
    Math.abs(a.y - b.y) < a.halfHeight + b.halfHeight;
}

export function wheelLayout(side: number, counts?: ShapeCounts, rings: 'both' | 'inner' = 'both') {
  const compact = rings === 'inner';
  const ringRadius = side * 0.30;
  const ids: SectorId[] = FAMILIES.map(({ id }) => id);
  if (!compact) ids.push('other');

  // Give small families a readable wedge and allocate more space to the denser bands.
  const widths = compact ? [55, 55, 55, 70, 70, 55] : [28, 28, 28, 56, 38, 28, 154];
  let from = 0;
  const sectors: WheelSector[] = ids.map((id, i) => {
    const sector = { id, from, to: from + widths[i] };
    from = sector.to;
    return sector;
  });
  const names = sectors.map(({ id, from, to }) => ({
    id,
    ...wheelPoint(side, compact ? side * 0.395 : ringRadius, (from + to) / 2),
  }));
  const occupied: Box[] = names.map((point) => ({ ...point, halfWidth: compact ? 38 : 61, halfHeight: compact ? 15 : 21 }));
  occupied.push({ x: side / 2, y: side / 2, halfWidth: side * 0.095, halfHeight: side * 0.08 });

  const labels: WheelLabel[] = [];
  const maximum = compact ? 17 : 23;
  for (const sector of sectors) {
    const shapes = SHAPES.filter((shape) => (shape.family ?? 'other') === sector.id && (!compact || shape.ring === 'inner'));
    for (const ring of ['inner', 'outer'] as const) {
      const band = shapes.filter((shape) => shape.ring === ring);
      const outer = ring === 'outer';
      // The other patterns have no inner ring: they take the whole depth of their sector.
      const minRadius = side * (outer ? (sector.id === 'other' ? 0.15 : 0.335) : 0.14);
      const maxRadius = side * (outer ? 0.48 : compact ? 0.34 : 0.265);
      // Spread slots across the band, then search near each slot for room for the horizontal box.
      const rows = outer ? (sector.id === 'other' ? 6 : 2) : compact ? 2 : 1;
      const columns = Math.ceil(band.length / rows);
      band.forEach((shape, index) => {
        const targetAngle = sector.from + (sector.to - sector.from) * (Math.floor(index / rows) + 0.5) / columns;
        const targetRadius = minRadius + (maxRadius - minRadius) * ((index % rows) + 0.5) / rows;
        const size = counts
          ? Math.min(maximum, 14 + (compact ? 0.65 : 2) * Math.log1p(Math.max(0, (counts[shape.id]?.words ?? 0) - 10) / 10))
          : compact ? 16 : 21;
        // Reserve the largest hit area so loading counts cannot move any label.
        const halfWidth = labelWidth(shape.template, maximum) / 2 + 3;
        const halfHeight = maximum * 0.7 + 5;
        let best: Box | undefined;
        let distance = Infinity;
        for (let radius = minRadius; radius <= maxRadius; radius += side / 180) {
          for (let angle = sector.from + 2; angle <= sector.to - 2; angle += 1) {
            const point = wheelPoint(side, radius, angle);
            const box = { ...point, halfWidth, halfHeight };
            const score = Math.hypot(radius - targetRadius, (angle - targetAngle) * radius * Math.PI / 180);
            if (score >= distance) continue;
            if (Math.hypot(Math.abs(point.x - side / 2) + box.halfWidth, Math.abs(point.y - side / 2) + box.halfHeight) > side / 2) continue;
            if (occupied.some((item) => intersects(item, box))) continue;
            best = box;
            distance = score;
          }
        }
        if (!best) throw new RangeError(`No room for wheel label ${shape.id} at side ${side}`);
        occupied.push(best);
        labels.push({ id: shape.id, sector: sector.id, ring, x: best.x, y: best.y, size });
      });
    }
  }
  return { sectors, labels, names, ringRadius };
}
