import type { Lang } from './lang';

/** The seven binyanim in the usual order of grammar books; the menorah has its own (content/binyanim). */
export const BINYAN_IDS = ['paal', 'nifal', 'piel', 'pual', 'hifil', 'hufal', 'hitpael'] as const;
export type Binyan = (typeof BINYAN_IDS)[number];
export type Voice = 'active' | 'passive';
export type Gender = 'masculine' | 'feminine';
/** The position of a root letter. */
export type Radical = 1 | 2 | 3 | 4;
export const isRadical = (k: number | null | undefined): k is Radical => k === 1 || k === 2 || k === 3 || k === 4;
export type Tense = 'present' | 'past' | 'future' | 'imperative' | 'infinitive';
export type FormSlot = `${Exclude<Tense, 'infinitive'>}.${string}` | 'infinitive'; // e.g. 'past.1s', 'present.fp'
export type PartKind = 'prefix' | 'pattern' | 'root' | 'suffix';
export interface BreakdownPart { text: string; kind: PartKind; radical?: Radical }
export type ChangeKind = 'dropped' | 'vowel-letter' | 'assimilated' | 'metathesis' | 'doubled';
/** The changes a rule of Hitpa'el can cause on its own, with no root note behind them. */
export type HitpaelRule = Extract<ChangeKind, 'metathesis' | 'assimilated'>;
export interface RadicalChange { radical: Radical; change: ChangeKind; noteIndex: number | null }
export interface Breakdown { parts: BreakdownPart[]; changes: RadicalChange[] }
export interface RootNote extends Fallback { text: string; radical: Radical | null }
export interface FormView { slot: FormSlot; form: string; everyday: string; breakdown: Breakdown | null }
/** On whatever carries a meaning or a note: set when it is English because the language asked for has none yet. */
export interface Fallback { english?: true }
export interface VerbView extends Fallback {
  id: number;
  binyan: Binyan;
  voice: Voice;
  slug: string;
  lemma: string;
  translation: string | null;
  activeLemma: string | null;
  activeTranslation: string | null;
  /** `activeTranslation` is English because the language asked for has none yet. */
  activeEnglish?: true;
  sourceUrl: string;
  /** Why it shares a meaning with another verb of its root, in the language asked for (content/same-meaning). */
  comment?: string;
  forms: FormView[];
}
/** A non-verb word with the root (noun, adjective, adverb, …), as its Pealim page describes it. */
export interface WordView extends Fallback {
  slug: string;
  lemma: string;
  translation: string | null;
  /** "noun", "adjective", "preposition", … ; null when unknown. */
  pos: string | null;
  gender: Gender | null;
  /** The noun pattern as Pealim names it ("kittul") and its key ("qittul"). */
  pattern: string | null;
  patternKey: string | null;
  /** The word's Pealim page; null when that page answered 404/410 at the last sync. */
  sourceUrl: string | null;
  /** A noun's plural, pointed; null when its page shows none (and for every other part of speech). */
  plural: string | null;
}
/** The size of one shape of the wheel: its words, and of them the masculine nouns with a plural and those whose plural ends in ־וֹת. */
export interface ShapeCount { words: number; masculine: number; masculineOt: number }
/** By shape id; every shape is present, one without words with zeros. */
export type ShapeCounts = Record<string, ShapeCount>;
export interface ShapeWord extends WordView {
  rootKey: string;
  /** The root as shown ("ד־ב־ר"). */
  root: string;
}
export interface ShapeView {
  /** The language of its meanings; absent means English. */
  lang?: Lang;
  id: string;
  words: ShapeWord[];
}
export interface RootView {
  /** The language of its meanings and notes; absent means English. */
  lang?: Lang;
  key: string; root: string; radicals: string[]; notes: RootNote[]; verbs: VerbView[]; words: WordView[];
}
/** One root in a letter's list; `meaning` is the meaning of its most basic active verb (Pa'al first). */
export interface RootListItem extends Fallback { key: string; root: string; binyanCount: number; meaning: string | null }
/** How many roots the site has, and how many of them are productive (see shared/productive). */
export interface RootCounts { roots: number; productive: number }
/** The site's root counts overall and per first letter (a letter with no roots is absent). */
export interface RootStats extends RootCounts { byLetter: Record<string, RootCounts> }
interface Hit {
  /** The key of its root, and the root as shown ("ד־ב־ר"). */
  key: string;
  root: string;
  /** The language whose meaning matched, when it is not the page's: the search moves the page to it. */
  lang?: Lang;
  matched: { kind: 'form' | 'root' | 'lemma' | 'translation'; slot?: FormSlot };
}
export interface VerbHit extends Hit, Fallback {
  binyan: Binyan;
  verbId: number;
  slug: string;
  lemma: string;
  translation: string | null;
}
export interface WordHit extends Hit, WordView {}
/** What a search found: verbs first, then other words. */
export type SearchHit = VerbHit | WordHit;
export const isVerbHit = (hit: SearchHit): hit is VerbHit => 'verbId' in hit;
