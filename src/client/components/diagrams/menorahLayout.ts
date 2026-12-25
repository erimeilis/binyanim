import { found } from '@/src/shared/found';
import type { Binyan } from '@/src/shared/types';

/** Hitpa'el, the stem, stands between the passive and the active arms. */
export type Zone = 'passive' | 'middle' | 'active';
export interface ArmLayout {
  binyan: Binyan;
  y: number;
  arc: 'outer' | 'middle' | 'inner' | 'stem';
  zone: Zone;
}

const ARMS: readonly Omit<ArmLayout, 'y'>[] = [
  { binyan: 'nifal', arc: 'outer', zone: 'passive' },
  { binyan: 'pual', arc: 'middle', zone: 'passive' },
  { binyan: 'hufal', arc: 'inner', zone: 'passive' },
  { binyan: 'hitpael', arc: 'stem', zone: 'middle' },
  { binyan: 'hifil', arc: 'inner', zone: 'active' },
  { binyan: 'piel', arc: 'middle', zone: 'active' },
  { binyan: 'paal', arc: 'outer', zone: 'active' },
];

/** Seven arms top to bottom in menorah order, evenly spaced inside `height`; the stem (Hitpa'el) is the middle one. */
export const menorahLayout = (height: number): ArmLayout[] => ARMS.map((arm, i) => ({ ...arm, y: (height / ARMS.length) * (i + 0.5) }));

/** The menorah zone a binyan is drawn in. */
export const zoneOf = (binyan: Binyan): Zone => found(ARMS.find((arm) => arm.binyan === binyan), binyan).zone;
