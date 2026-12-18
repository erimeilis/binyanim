import { SLOTS } from '../../content/endings';
import { breakDown } from '../../src/breakdown/breakdown';
import { baseLetter, plain, rootKey, rootPlain, rootRadicals } from '../../src/shared/hebrew';
import type { Binyan, Breakdown, FormSlot, RootNote } from '../../src/shared/types';
import { binyanFromLabel, withRadicals, type PealimPage } from './pealim-page';

export interface PealimEntry { slug: string; root: string; translation: string; sourceUrl: string; data: any }
export interface RootRow { key: string; root: string; plain: string; firstLetter: string; radicals: string[]; notes: RootNote[]; binyanCount: number }
export interface VerbRow {
  ref: string; rootKey: string; binyan: Binyan; voice: 'active' | 'passive'; slug: string; activeRef: string | null;
  lemma: string; lemmaPlain: string; translation: string | null; translationWords: string | null; sourceUrl: string;
}
export interface FormRow { verbRef: string; slot: FormSlot; form: string; plain: string; everyday: string; breakdown: Breakdown | null }
export interface BuildResult {
  roots: RootRow[]; verbs: VerbRow[]; forms: FormRow[]; skipped: { slug: string; reason: string }[];
  coverage: Record<Binyan, { forms: number; explained: number }>;
}

const PASSIVE_OF: Partial<Record<Binyan, Binyan>> = { piel: 'pual', hifil: 'hufal' };
const BINYANIM: Binyan[] = ['paal', 'nifal', 'piel', 'pual', 'hifil', 'hufal', 'hitpael'];
const TENSE_CELL: Record<string, string> = { present: 'AP', past: 'PERF', future: 'IMPF', imperative: 'IMP' };

const nfc = (s: string): string => s.normalize('NFC');

/** Pealim cell id of a slot, e.g. 'past.1s' -> 'PERF-1s', 'infinitive' -> 'INF-L'. */
export function cellId(slot: FormSlot): string {
  if (slot === 'infinitive') return 'INF-L';
  const [tense, person] = slot.split('.');
  return `${TENSE_CELL[tense]}-${person}`;
}

function formOf(forms: any, slot: FormSlot): string {
  if (!forms) return '';
  const raw = slot === 'infinitive' ? forms.infinitive : forms[slot.split('.')[0]]?.[slot.split('.')[1]];
  return typeof raw === 'string' ? nfc(raw) : '';
}

const translationWords = (t: string): string => ` ${t.toLowerCase().replace(/[^\p{L}]+/gu, ' ').trim()} `;

export function buildRows(entries: PealimEntry[], pages: Map<string, PealimPage>): BuildResult {
  const verbs: VerbRow[] = [];
  const forms: FormRow[] = [];
  const skipped: BuildResult['skipped'] = [];
  const coverage = Object.fromEntries(BINYANIM.map((b) => [b, { forms: 0, explained: 0 }])) as BuildResult['coverage'];
  const rootMap = new Map<string, { row: RootRow; binyanim: Set<Binyan>; seen: Set<string> }>();

  for (const entry of entries) {
    const page = pages.get(entry.slug);
    if (!page || page.binyan === null) {
      skipped.push({ slug: entry.slug, reason: 'no binyan label' });
      continue;
    }
    const stored: string | null = entry.data?.voices?.active?.binyan ?? null;
    if (stored !== null) {
      const storedBinyan = binyanFromLabel(stored);
      if (storedBinyan !== page.binyan) {
        skipped.push({ slug: entry.slug, reason: `label mismatch: stored ${storedBinyan ?? stored}, page ${page.binyan}` });
        continue;
      }
    }
    const activeForms = entry.data?.voices?.active?.forms;
    if (!activeForms) {
      skipped.push({ slug: entry.slug, reason: 'no active forms' });
      continue;
    }
    const passiveForms = entry.data?.voices?.passive?.forms;
    const passiveBinyan = PASSIVE_OF[page.binyan];
    if (passiveForms && !passiveBinyan) {
      skipped.push({ slug: entry.slug, reason: `unexpected passive under ${page.binyan}` });
    }

    const root = nfc(entry.root);
    const key = rootKey(root);
    const radicals = rootRadicals(root);
    let acc = rootMap.get(key);
    if (!acc) {
      acc = {
        row: { key, root, plain: rootPlain(root), firstLetter: baseLetter(radicals[0] ?? ''), radicals, notes: [], binyanCount: 0 },
        binyanim: new Set(),
        seen: new Set(),
      };
      rootMap.set(key, acc);
    }
    // Fresh and cached pages alike: the radical comes from the note text and this root's radical count.
    const notes = withRadicals(page.rootNotes, radicals.length);
    for (const n of notes) {
      if (!acc.seen.has(n.text)) {
        acc.seen.add(n.text);
        acc.row.notes.push(n);
      }
    }

    const rootNotes = acc.row.notes;
    const addVoice = (voice: 'active' | 'passive', binyan: Binyan, src: any) => {
      const ref = `${entry.slug}:${voice}`;
      const lemma = voice === 'active' ? formOf(src, 'infinitive') : formOf(src, 'past.3ms');
      verbs.push({
        ref, rootKey: key, binyan, voice, slug: entry.slug,
        activeRef: voice === 'passive' ? `${entry.slug}:active` : null,
        lemma, lemmaPlain: plain(lemma),
        translation: voice === 'active' ? entry.translation : null,
        translationWords: voice === 'active' ? translationWords(entry.translation) : null,
        sourceUrl: entry.sourceUrl,
      });
      acc!.binyanim.add(binyan);
      for (const slot of SLOTS) {
        const form = formOf(src, slot);
        if (form === '') continue;
        const id = (voice === 'passive' ? 'passive-' : '') + cellId(slot);
        const p = plain(form);
        const pageBreakdown = breakDown(form, slot, binyan, radicals, notes);
        // The engine indexes this page's notes; the UI resolves against the root's merged list.
        const breakdown = pageBreakdown && {
          ...pageBreakdown,
          changes: pageBreakdown.changes.map((c) =>
            c.noteIndex === null ? c : { ...c, noteIndex: rootNotes.findIndex((n) => n.text === notes[c.noteIndex!].text) }),
        };
        forms.push({ verbRef: ref, slot, form, plain: p, everyday: nfc(page.everyday[id] ?? p), breakdown });
        coverage[binyan].forms++;
        if (breakdown) coverage[binyan].explained++;
      }
    };

    addVoice('active', page.binyan, activeForms);
    if (passiveForms && passiveBinyan) addVoice('passive', passiveBinyan, passiveForms);
  }

  const roots = [...rootMap.values()].map(({ row, binyanim }) => ({ ...row, binyanCount: binyanim.size }));
  return { roots, verbs, forms, skipped, coverage };
}
