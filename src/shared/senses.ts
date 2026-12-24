import type { Lang } from './lang';

/**
 * The senses of a meaning, for comparing two: no explanations in parentheses, no English "to". On purpose "to change
 * (something)" and "to change (oneself)" are the same sense here: the reader sees one word on two verbs, and the comment
 * is there to explain what the parentheses only hint at. Most others say "(lit.)", "(rare)" or name a preposition.
 */
export function senses(meaning: string | null, lang: Lang): Set<string> {
  let text = meaning ?? '';
  for (let before = ''; before !== text; ) {
    before = text;
    text = text.replace(/\([^()]*\)/g, '');
  }
  const parts = text.split(/[,;]/).map((s) => s.replace(/\s+/g, ' ').trim().toLowerCase());
  return new Set(parts.map((s) => (lang === 'en' ? s.replace(/^to /, '') : s)).filter((s) => s !== ''));
}

export const shareSense = (a: string | null, b: string | null, lang: Lang): boolean => {
  const other = senses(b, lang);
  return [...senses(a, lang)].some((s) => other.has(s));
};
