import { parse, type HTMLElement } from 'node-html-parser';
import { BINYANIM } from '@/content/binyanim';
import { personOf, SLOTS, tenseOf } from '@/content/endings';
import { isRadical, type Binyan, type FormSlot, type RootNote, type Tense, type Voice } from '@/src/shared/types';
import { clean } from './pealim-text';

export interface PealimPage {
  binyan: Binyan | null;
  rootNotes: RootNote[];
  /** The spelling without points of each form that has one of its own, by cell id. */
  everyday: Record<string, string>;
}

const TENSE_CELL: Readonly<Record<Tense, string>> = { present: 'AP', past: 'PERF', future: 'IMPF', imperative: 'IMP', infinitive: 'INF' };

/** Pealim's id of a slot's table cell, e.g. 'past.1s' -> 'PERF-1s', 'infinitive' -> 'INF-L'; a passive verb's has a prefix. */
export const cellId = (slot: FormSlot, voice: Voice): string =>
  `${voice === 'passive' ? 'passive-' : ''}${TENSE_CELL[tenseOf(slot)]}-${personOf(slot) ?? 'L'}`;

const CELL_IDS = new Set(SLOTS.flatMap((slot) => [cellId(slot, 'active'), cellId(slot, 'passive')]));

/** Pealim's label of a binyan ("PI'EL", with any apostrophe) is the site's own name for it in capitals. */
export function binyanFromLabel(label: string): Binyan | null {
  const name = clean(label).replace(/[’‘`]/g, "'").toUpperCase();
  return BINYANIM.find((b) => b.name.toUpperCase() === name)?.id ?? null;
}

/** The subject of a note: "The <position> radical of this word …". Any other position the note names is its object. */
const SUBJECT = /\bthe (first|initial|second|middle|third|final|last) radical of this word\b/gi;

/** The words a note uses for a position, and the root letter each names; "middle" names one only among three. */
const POSITIONS: readonly { word: RegExp; radical: (count: number) => number | null }[] = [
  { word: /\b(first|initial)\b/, radical: () => 1 },
  { word: /\bsecond\b/, radical: () => 2 },
  { word: /\bmiddle\b/, radical: (count) => (count === 3 ? 2 : null) },
  { word: /\bthird\b/, radical: () => 3 },
  { word: /\b(final|last)\b/, radical: (count) => count },
];

/**
 * The radical a note is about. When the note has a subject phrase ("The first radical of this word can assimilate
 * with the second radical …"), only the subject phrase counts; otherwise every position word in the paragraph does.
 * Either way, more than one distinct position gives null.
 */
export function radicalOf(sentence: string, count: number): RootNote['radical'] {
  const subjects = [...sentence.matchAll(SUBJECT)].map((m) => m[1]);
  const s = (subjects.length > 0 ? subjects.join(' ') : sentence).toLowerCase();
  const named = new Set(POSITIONS.filter(({ word }) => word.test(s)).map(({ radical }) => radical(count)));
  const [only] = named;
  return named.size === 1 && isRadical(only) ? only : null;
}

/**
 * Notes with their radical re-derived from the text and the root's radical count. A cached page keeps the radical the
 * parser of its day stored; every consumer reads notes through this, so a parser change reaches cached pages too.
 */
export const withRadicals = (notes: readonly { text: string }[], count: number): RootNote[] =>
  notes.map(({ text }) => ({ text, radical: radicalOf(text, count) }));

const textOf = (el: HTMLElement | null | undefined): string => clean(el?.text ?? '');

/** The paragraphs right after an element, up to the first thing that is no paragraph. */
function paragraphsAfter(el: HTMLElement): HTMLElement[] {
  const next = el.nextElementSibling;
  return next?.tagName === 'P' ? [next, ...paragraphsAfter(next)] : [];
}

const NO_PROPERTIES = 'This root does not have any special conjugation properties.';

/** The notes under the "Root: ד - ב - ר" line; none without it. */
function notesOf(paragraphs: readonly HTMLElement[]): RootNote[] {
  const rootLine = paragraphs.find((p) => textOf(p).startsWith('Root:'));
  if (!rootLine) return [];
  const letters = textOf(rootLine).replace(/^Root:/, '').split('-').filter((x) => x.trim() !== '');
  const notes = paragraphsAfter(rootLine).map((p) => ({ text: textOf(p) }));
  return withRadicals(notes.filter(({ text }) => text !== '' && text !== NO_PROPERTIES), letters.length);
}

/** "~ דיברתי" under a form's cell: how it is written without points. */
const everydayOf = (cell: HTMLElement): string => textOf(cell.querySelector('span.chaser')).replace(/^~\s*/, '');

export function parsePealimPage(html: string): PealimPage {
  const page = parse(html);
  const paragraphs = page.querySelectorAll('p');
  const verbLine = paragraphs.find((p) => /^Verb\s*[–-]/.test(textOf(p)));
  const cells = page.querySelectorAll('div[id]').filter(({ id }) => CELL_IDS.has(id));
  return {
    binyan: binyanFromLabel(textOf(verbLine?.querySelector('b'))),
    rootNotes: notesOf(paragraphs),
    everyday: Object.fromEntries(cells.map((cell) => [cell.id, everydayOf(cell)] as const).filter(([, spelling]) => spelling !== '')),
  };
}
