import type { Binyan } from '../../shared/types';

export interface ArmLayout {
  binyan: Binyan;
  y: number;
  arc: 'outer' | 'middle' | 'inner' | 'stem';
  zone: 'passive' | 'active';
}

const ARMS: ReadonlyArray<Pick<ArmLayout, 'binyan' | 'arc' | 'zone'>> = [
  { binyan: 'nifal', arc: 'outer', zone: 'passive' },
  { binyan: 'pual', arc: 'middle', zone: 'passive' },
  { binyan: 'hufal', arc: 'inner', zone: 'passive' },
  { binyan: 'hitpael', arc: 'stem', zone: 'active' },
  { binyan: 'hifil', arc: 'inner', zone: 'active' },
  { binyan: 'piel', arc: 'middle', zone: 'active' },
  { binyan: 'paal', arc: 'outer', zone: 'active' },
];

/** Seven arms top to bottom in menorah order, evenly spaced inside `height`; the stem (Hitpa'el) is the middle one. */
export function menorahLayout(height: number): ArmLayout[] {
  const step = height / ARMS.length;
  return ARMS.map((arm, i) => ({ ...arm, y: step * (i + 0.5) }));
}

/** The menorah zone a binyan is drawn in: Hitpa'el, the stem, stands between the passive and the active arms. */
export function zoneOf(binyan: Binyan): 'passive' | 'middle' | 'active' {
  const arm = ARMS.find((a) => a.binyan === binyan)!;
  return arm.arc === 'stem' ? 'middle' : arm.zone;
}
