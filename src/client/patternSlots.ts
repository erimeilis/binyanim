import type { Radical } from './radicalColors';

export interface PatternPiece {
  text: string;
  radical?: Radical;
}

/**
 * Slot a root into a binyan display pattern ('CiCeC', or alternatives 'yiCCoC / yiCCaC').
 * In each alternative the C's are replaced, in order, by the radicals when there are exactly as
 * many C's as radicals; otherwise (a 4-radical root, or no root) the alternative stays as it is.
 * Returns one piece list per alternative; each radical is its own piece.
 */
export function slotPattern(display: string, radicals: readonly string[]): PatternPiece[][] {
  return display.split(' / ').map((alt) => {
    const cs = [...alt].filter((ch) => ch === 'C').length;
    if (radicals.length === 0 || cs !== radicals.length) return [{ text: alt }];
    const pieces: PatternPiece[] = [];
    let k = 0;
    for (const ch of alt) {
      if (ch === 'C') {
        pieces.push({ text: radicals[k], radical: (k + 1) as Radical });
        k++;
      } else if (pieces.length > 0 && pieces[pieces.length - 1].radical === undefined) {
        pieces[pieces.length - 1].text += ch;
      } else {
        pieces.push({ text: ch });
      }
    }
    return pieces;
  });
}
