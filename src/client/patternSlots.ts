import type { Radical } from '@/src/shared/types';

interface PatternPiece {
  text: string;
  radical?: Radical;
}

/**
 * Slot a root into a binyan display pattern ('CiCeC', or alternatives 'yiCCoC / yiCCaC').
 * In each alternative the C's are replaced, in order, by the radicals when there are exactly as
 * many C's as radicals; otherwise (a 4-radical root, or no root) the alternative stays as it is.
 * Returns one piece list per alternative; each radical is its own piece.
 */
export const slotPattern = (display: string, radicals: readonly string[]): PatternPiece[][] =>
  display.split(' / ').map((alt) => {
    const between = alt.split('C');
    if (radicals.length === 0 || between.length - 1 !== radicals.length) return [{ text: alt }];
    return between
      .flatMap((text, i): PatternPiece[] => [{ text }, { text: radicals[i] ?? '', radical: (i + 1) as Radical }])
      .slice(0, -1)
      .filter(({ text }) => text !== '');
  });
