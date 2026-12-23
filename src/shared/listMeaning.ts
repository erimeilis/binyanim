import type { Lang } from './lang';

/**
 * A meaning for a compact list (roots browser, search results, menorah arms): the infinitive "to" that opens each
 * sense is noise there, so "to work; to operate, to function" reads "work; operate, function" and "to be advanced"
 * reads "be advanced". Only top-level senses lose it: text inside parentheses is explanation and stays as written,
 * e.g. "(לְהוֹרִיק, to become green)". The verb's own heading keeps the full meaning.
 * Only English has it: a Ukrainian infinitive has no such word, and a Romanian one keeps its "a" ("a se spăla").
 */
export function listMeaning(meaning: string, lang: Lang = 'en'): string {
  if (lang !== 'en') return meaning;
  let out = '';
  let depth = 0;
  let senseStart = true;
  for (let i = 0; i < meaning.length; i++) {
    const ch = meaning[i];
    if (senseStart && depth === 0) {
      const lead = /^\s*to\s+/i.exec(meaning.slice(i));
      if (lead) {
        out += lead[0].slice(0, lead[0].search(/\S/));
        i += lead[0].length - 1;
        senseStart = false;
        continue;
      }
      if (!/\s/.test(ch)) senseStart = false;
    }
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (depth === 0 && (ch === ',' || ch === ';')) senseStart = true;
    out += ch;
  }
  return out;
}
