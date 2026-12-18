import { parse, type HTMLElement } from 'node-html-parser';
import { PEALIM_LABEL } from '../../content/binyanim';
import type { Binyan, RootNote } from '../../src/shared/types';

export interface PealimPage {
  binyan: Binyan | null;
  rootNotes: RootNote[];
  everyday: Record<string, string>;
}

const BIDI = /[‎‏‪-‮⁦-⁩؜]/g;
const NO_PROPERTIES = 'This root does not have any special conjugation properties.';

const clean = (s: string): string => s.replace(BIDI, '').replace(/\s+/g, ' ').trim();

export function binyanFromLabel(label: string): Binyan | null {
  const key = clean(label).replace(/[’‘`]/g, "'").toUpperCase();
  return Object.hasOwn(PEALIM_LABEL, key) ? PEALIM_LABEL[key] : null;
}

/** The subject of a note: "The <position> radical of this word …". Any other position the note names is its object. */
const SUBJECT = /\bthe (first|initial|second|middle|third|final|last) radical of this word\b/gi;

/**
 * The radical a note is about. When the note has a subject phrase ("The first radical of this word can assimilate
 * with the second radical …"), only the subject phrase counts; otherwise every position word in the paragraph does.
 * Either way, more than one distinct position gives null.
 */
export function radicalOf(sentence: string, count: number): RootNote['radical'] {
  const subjects = [...sentence.matchAll(SUBJECT)].map((m) => m[1]);
  const s = (subjects.length > 0 ? subjects.join(' ') : sentence).toLowerCase();
  const found = new Set<string>();
  if (/\b(first|initial)\b/.test(s)) found.add('1');
  if (/\bsecond\b/.test(s)) found.add('2');
  if (/\bmiddle\b/.test(s)) found.add(count === 3 ? '2' : 'middle4');
  if (/\bthird\b/.test(s)) found.add('3');
  if (/\b(final|last)\b/.test(s)) found.add(String(count));
  if (found.size !== 1) return null;
  const n = Number([...found][0]);
  return n === 1 || n === 2 || n === 3 || n === 4 ? n : null;
}

/**
 * Notes with their radical re-derived from the text and the root's radical count. A cached page keeps the radical the
 * parser of its day stored; every consumer reads notes through this, so a parser change reaches cached pages too.
 */
export function withRadicals(notes: readonly RootNote[], count: number): RootNote[] {
  return notes.map((n) => ({ text: n.text, radical: radicalOf(n.text, count) }));
}

function nextElement(el: HTMLElement): HTMLElement | null {
  let n = el.nextElementSibling;
  return n ?? null;
}

export function parsePealimPage(html: string): PealimPage {
  const root = parse(html);
  const paragraphs = root.querySelectorAll('p');

  const verbP = paragraphs.find((el) => /^Verb\s*[–-]/.test(clean(el.text)));
  const binyan = verbP ? binyanFromLabel(verbP.querySelector('b')?.text ?? '') : null;

  const rootP = paragraphs.find((el) => clean(el.text).startsWith('Root:'));
  const rootNotes: RootNote[] = [];
  if (rootP) {
    const letters = clean(rootP.text).replace(/^Root:/, '').split('-').map((x) => x.trim()).filter(Boolean);
    const count = letters.length;
    for (let el = nextElement(rootP); el && el.tagName === 'P'; el = nextElement(el)) {
      const text = clean(el.text);
      if (text === '' || text === NO_PROPERTIES) continue;
      rootNotes.push({ text, radical: radicalOf(text, count) });
    }
  }

  const everyday: Record<string, string> = {};
  for (const cell of root.querySelectorAll('div[id]')) {
    const id = cell.getAttribute('id');
    if (!id || !/^(passive-)?(PERF|AP|IMPF|IMP|INF)-/.test(id)) continue;
    const chaser = cell.querySelector('span.chaser');
    if (!chaser) continue;
    const value = clean(chaser.text).replace(/^~\s*/, '').trim();
    if (value) everyday[id] = value;
  }

  return { binyan, rootNotes, everyday };
}
