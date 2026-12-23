import type { Binyan, BreakdownPart, ChangeKind, Tense } from '../../src/shared/types';

/** A person slot's key: the part of a FormSlot after the dot. */
export type PersonKey =
  | 'ms' | 'fs' | 'mp' | 'fp'
  | '1s' | '1p' | '2ms' | '2fs' | '2mp' | '2fp' | '3ms' | '3fs' | '3p' | '3mp' | '3fp';

type Pos =
  | 'noun' | 'adjective' | 'adverb' | 'preposition' | 'pronoun' | 'conjunction'
  | 'cardinal numeral' | 'ordinal numeral' | 'interjection';

/** Every text of the site in one language, apart from the meanings of verbs and words (content/meanings). */
export interface Text {
  /** The browser-tab titles; the site's name stays "Binyanimator". */
  title: {
    home: string; roots: string; rootsLetter: (letter: string) => string; search: (q: string) => string;
    root: (root: string) => string; rootNotFound: string; notFound: string;
    /** The title a root's page is shared and indexed under. */
    sharedRoot: (root: string) => string;
  };
  /** The description of every page but a root's, for search engines and link previews. */
  description: string;
  /** The roots link reads `browse` + `browseNoun`; under 480px only the noun, capitalized. */
  nav: { primary: string; browse: string; browseNoun: string; language: string };
  theme: { system: string; light: string; dark: string; label: (now: string, next: string) => string };
  search: {
    label: string; site: string; close: string; clear: string; placeholder: string; searching: string; failed: string;
    intro: string; resultsFor: string; quotes: readonly [string, string]; none: string; root: string;
  };
  home: { heading: string; intro: string; binyanim: string; binyanimText: string };
  notFound: { heading: string; back: string };
  loading: string;
  roots: {
    pick: string; letters: string; failed: string; none: string; startingWith: string;
    /** "productive", agreeing with the count. */
    productive: (n: number) => string;
    /** What productive means: "(in 4 or more of the 7 binyanim)". */
    productiveMeans: (min: number) => string;
    badge: (count: number, productive: boolean) => string;
  };
  count: {
    number: (n: number) => string;
    /** The noun alone, agreeing with the count: "roots". */
    rootsWord: (n: number) => string;
    /** "1,234 roots". */
    roots: (n: number) => string;
  };
  root: {
    /** `link` opens the roots browser; it stands between `text` and `after`. */
    missing: { heading: string; text: string; link: string; after: string };
    inBinyanim: (n: number) => string;
    failed: string; verbNotHere: string; tapVerb: string;
    notes: string; noNotes: string;
    letter: (k: number) => string;
  };
  menorah: { active: string; passive: string };
  verb: { formsOf: (lemma: string) => string; source: string; tapForm: string; changes: string };
  words: {
    heading: string; other: string; pos: Record<Pos, string>;
    genderShort: { masculine: string; feminine: string }; gender: { masculine: string; feminine: string };
    pattern: (pattern: string) => string; actionNouns: (binyan: string) => string;
  };
  endings: { heading: string; person: string; prefix: string; suffix: string };
  tenses: string;
  /** Tab titles. */
  tenseTitle: Record<Tense, string>;
  /** Inside a line: "past · I". */
  tense: Record<Tense, string>;
  person: Record<PersonKey, string>;
  breakdown: {
    parts: string; none: string; root: string;
    pattern: (binyan: string, tense: string) => string;
    prefix: string; and: string; ending: string; sameLetters: string; noAffix: string;
    /** What a part of a form is; `k` is its root letter's position. */
    part: Record<BreakdownPart['kind'] | 'vowelLetter', (k?: number) => string>;
  };
  change: Record<ChangeKind, (k: number) => string>;
  hitpael: Record<'metathesis' | 'assimilated', string>;
  binyan: Record<Binyan, { name: string; sense: string }>;
  /** Meaning lines made from the active verb's. */
  meaning: {
    passiveOf: (lemma: string, meaning: string | null) => string;
    rarelyUsed: (lemma: string, meaning: string | null) => string;
  };
  footer: string;
  /** Pealim's root notes, by its English sentence. */
  notes: Readonly<Record<string, string>>;
}
