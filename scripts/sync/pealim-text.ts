const BIDI = /[‎‏‪-‮⁦-⁩؜]/g;

/** Text of a Pealim page on one line, without the invisible marks that set its direction. */
export const clean = (s: string): string => s.replace(BIDI, '').replace(/\s+/g, ' ').trim();
