import type { Lang } from './lang';
import { withoutParentheses } from './senses';

/**
 * A meaning for a compact list (roots browser, search results, menorah arms): the infinitive "to" that opens each
 * sense is noise there, so "to work; to operate, to function" reads "work; operate, function" and "to be advanced"
 * reads "be advanced". Only top-level senses lose it: text inside parentheses is explanation and stays as written,
 * e.g. "(לְהוֹרִיק, to become green)". The verb's own heading keeps the full meaning.
 * Only English has it: a Ukrainian infinitive has no such word, and a Romanian one keeps its "a" ("a se spăla").
 */
export function listMeaning(meaning: string, lang: Lang = 'en'): string {
  if (lang !== 'en') return meaning;
  return meaning.replace(/(^|[,;])(\s*)to\s+/gi, (whole, separator: string, space: string, at: number) =>
    // An open parenthesis before it that nothing has closed: this "to" is in an explanation.
    withoutParentheses(meaning.slice(0, at)).includes('(') ? whole : separator + space);
}
