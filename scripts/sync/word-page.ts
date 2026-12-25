import { parse } from 'node-html-parser';
import { PARTS_OF_SPEECH } from '@/content/mishkalim';
import { nfc } from '@/src/shared/hebrew';
import type { Gender } from '@/src/shared/types';
import { clean } from './pealim-text';

/**
 * What a Pealim word page says about a non-verb word, from its type line, e.g.
 * "Noun – <a href="/dict/?pos=noun&nm=qtila"><i>ktila</i> pattern</a>, feminine", "Preposition – <i>katil</i> pattern",
 * "Adjective".
 */
export interface WordPage {
  /** "noun", "adjective", "preposition", … (lower case); null when the page has no type line. */
  pos: string | null;
  gender: Gender | null;
  /** The pattern as the page shows it, e.g. "ktila". */
  pattern: string | null;
  /** Pealim's key for the pattern (the `nm` of its link), e.g. "qtila"; null when the pattern is not linked. */
  patternKey: string | null;
  /** A noun's absolute plural as the page's forms table shows it, pointed (the first when it shows two); null when it shows none. */
  plural: string | null;
}

/** A type line: a capitalised part of speech, then optionally " – <pattern> pattern", then a gender after ", " or " – ". */
const TYPE_LINE = /^([A-Z][a-z]+(?: [a-z]+)?)(?:\s+–\s+(?:(.+?)\s+pattern)?)?(?:,?\s*(masculine|feminine))?$/;

/** The part-of-speech labels Pealim puts on a type line; any other paragraph ("See also") is not a type line. */
const ON_TYPE_LINE = new Set<string>([...PARTS_OF_SPEECH, 'proper noun', 'particle', 'quantifier', 'numeral']);

/** The answers of a Pealim page that is not there: not found, or gone for good. */
export type MissingStatus = 404 | 410;
export const isMissing = (status: number): status is MissingStatus => status === 404 || status === 410;

/** A word page that tells nothing: no type line. */
export const EMPTY_WORD_PAGE: WordPage = { pos: null, gender: null, pattern: null, patternKey: null, plural: null };

export function parseWordPage(html: string): WordPage {
  const root = parse(html);
  // The type line is the paragraph right after the page heading; no other paragraph is read as one.
  const p = root.querySelector('h2.page-header')?.nextElementSibling;
  const line = p?.tagName === 'P' ? TYPE_LINE.exec(clean(p.text)) : null;
  const pos = line?.[1]?.toLowerCase();
  if (!p || !line || !pos || !ON_TYPE_LINE.has(pos)) return EMPTY_WORD_PAGE;
  const [, , pattern, gender] = line;
  const href = p.querySelector('a[href*="nm="]')?.getAttribute('href') ?? '';
  // The forms table marks the absolute plural with id "p" ("pc" is the construct, "p-P-…" the forms with pronoun endings).
  const plural = pos === 'noun' ? nfc(clean(root.querySelector('[id="p"] .menukad')?.text ?? '')) : '';
  return {
    pos,
    gender: (gender as Gender | undefined) ?? null,
    pattern: pattern ? clean(pattern) : null,
    patternKey: new URLSearchParams(href.split('?')[1] ?? '').get('nm') || null,
    plural: plural || null,
  };
}
