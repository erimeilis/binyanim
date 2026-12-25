const EMOJI = /\p{Extended_Pictographic}[\uFE0F\u200D]*/gu;

/**
 * A meaning without the pictures Pealim puts in some of them: "🍎 apple" is "apple". A sense that has no word of its own
 * beside the picture, "♋ (astronomy, astrology)", keeps it: without it nothing would say what is meant.
 */
export function withoutEmoji(meaning: string): string {
  return meaning
    .split(';')
    .map((sense) => {
      const words = sense.replace(EMOJI, '');
      // Nothing taken out, or nothing left but a note in parentheses: the sense stays as it is written.
      if (words === sense || words.replace(/\([^()]*\)/g, '').trim() === '') return sense;
      return sense.slice(0, sense.length - sense.trimStart().length) + words.replace(/\s{2,}/g, ' ').trim();
    })
    .join(';');
}
