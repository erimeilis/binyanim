import { parse } from 'node-html-parser';

/**
 * What a Pealim word page says about a non-verb word, from its type line, e.g.
 * "Noun – <a href="/dict/?pos=noun&nm=qtila"><i>ktila</i> pattern</a>, feminine", "Preposition – <i>katil</i> pattern",
 * "Adjective".
 */
export interface WordPage {
  /** "noun", "adjective", "preposition", … (lower case); null when the page has no type line. */
  pos: string | null;
  gender: 'masculine' | 'feminine' | null;
  /** The pattern as the page shows it, e.g. "ktila". */
  pattern: string | null;
  /** Pealim's key for the pattern (the `nm` of its link), e.g. "qtila"; null when the pattern is not linked. */
  patternKey: string | null;
  /** A noun's absolute plural as the page's forms table shows it, pointed (the first when it shows two); null when it shows none. */
  plural: string | null;
}

const BIDI = /[‎‏‪-‮⁦-⁩؜]/g;
const clean = (s: string): string => s.replace(BIDI, '').replace(/\s+/g, ' ').trim();

/** A type line: a capitalised part of speech, then optionally " – <pattern> pattern", then a gender after ", " or " – ". */
const TYPE_LINE = /^([A-Z][a-z]+(?: [a-z]+)?)(?:\s+–\s+(?:(.+?)\s+pattern)?)?(?:,?\s*(masculine|feminine))?$/;

/** The part-of-speech labels Pealim puts on a type line; any other paragraph ("See also") is not a type line. */
const PARTS_OF_SPEECH = new Set([
  'noun', 'proper noun', 'adjective', 'adverb', 'preposition', 'pronoun', 'conjunction', 'interjection',
  'particle', 'quantifier', 'numeral', 'cardinal numeral', 'ordinal numeral',
]);

/** A word page that tells nothing: no type line. */
export const EMPTY_WORD_PAGE: WordPage = { pos: null, gender: null, pattern: null, patternKey: null, plural: null };

export function parseWordPage(html: string): WordPage {
  const root = parse(html);
  // The type line is the paragraph right after the page heading; no other paragraph is read as one.
  const p = root.querySelector('h2.page-header')?.nextElementSibling;
  if (p?.tagName === 'P') {
    const m = TYPE_LINE.exec(clean(p.text));
    if (m && PARTS_OF_SPEECH.has(m[1].toLowerCase())) {
      const link = p.querySelector('a[href*="nm="]');
      const nm = link ? new URLSearchParams(link.getAttribute('href')!.split('?')[1] ?? '').get('nm') : null;
      const pos = m[1].toLowerCase();
      // The forms table marks the absolute plural with id "p" ("pc" is the construct, "p-P-…" the forms with pronoun endings).
      const plural = pos === 'noun' ? clean(root.querySelector('[id="p"] .menukad')?.text ?? '').normalize('NFC') : '';
      return {
        pos,
        gender: (m[3] as WordPage['gender']) ?? null,
        pattern: m[2] ? clean(m[2]) : null,
        patternKey: nm || null,
        plural: plural || null,
      };
    }
  }
  return { ...EMPTY_WORD_PAGE };
}
