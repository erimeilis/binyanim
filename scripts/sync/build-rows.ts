import { SLOTS } from '../../content/endings';
import { ACTIVE_TRANSLATIONS } from '../../content/active-translations';
import { PASSIVE_TRANSLATIONS, UNUSED_PASSIVES } from '../../content/passive-translations';
import { breakDown } from '../../src/breakdown/breakdown';
import type { Lang } from '../../src/shared/lang';
import { searchWords } from '../../src/shared/searchWords';
import { baseLetter, plain, rootKey, rootPlain, rootRadicals } from '../../src/shared/hebrew';
import type { Binyan, Breakdown, FormSlot, RootNote } from '../../src/shared/types';
import { translateVerb, VERB_SOURCE, type MeaningReport, type Translated } from './meanings';
import { binyanFromLabel, withRadicals, type PealimPage } from './pealim-page';

export interface PealimEntry { slug: string; root: string; translation: string; sourceUrl: string; data: any }
export interface RootRow { key: string; root: string; plain: string; firstLetter: string; radicals: string[]; notes: RootNote[]; binyanCount: number }
export interface VerbRow {
  ref: string; rootKey: string; binyan: Binyan; voice: 'active' | 'passive'; slug: string; activeRef: string | null;
  lemma: string; lemmaPlain: string; translation: string | null; translationWords: string | null; sourceUrl: string;
  /** The meaning in the other languages; null where content/meanings has none yet. */
  meanings: Translated;
  meaningWords: Translated;
}
export interface FormRow { verbRef: string; slot: FormSlot; form: string; plain: string; everyday: string; breakdown: Breakdown | null }
export interface BuildResult {
  roots: RootRow[]; verbs: VerbRow[]; forms: FormRow[]; skipped: { slug: string; reason: string }[];
  /** Slugs whose passive verb is in neither PASSIVE_TRANSLATIONS nor UNUSED_PASSIVES of content/passive-translations. */
  untranslated: string[];
  /** Verbs whose meaning in another language is missing or was written for another English meaning. */
  meanings: MeaningReport;
  coverage: Record<Binyan, { forms: number; explained: number }>;
  /** Per root-note sentence: the forms of every verb whose own page carries that note, and how many got a breakdown. */
  noteCoverage: Map<string, { forms: number; explained: number }>;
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

/** A grammar label, not a meaning: "transitive", "intransitive", "(both) transitive and intransitive". */
const GRAMMAR_LABEL = /^(?:both )?(?:in)?transitive(?: and (?:in)?transitive)?$/i;

/**
 * The meaning without grammar labels: "(intransitive)" goes, "(a plane, transitive)" becomes "(a plane)".
 * Every other note in parentheses stays.
 */
export function withoutGrammarLabels(t: string): string {
  return t
    .replace(/\s*\(([^()]*)\)/g, (whole, inner: string) => {
      const parts = inner.split(/\s*,\s*/);
      const kept = parts.filter((part) => !GRAMMAR_LABEL.test(part.trim()));
      if (kept.length === parts.length) return whole;
      return kept.length === 0 ? '' : ` (${kept.join(', ')})`;
    })
    .replace(/\s+([,;])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** The spec's lemma: the infinitive; for Pu'al/Huf'al (no infinitive) the past 3ms. Falls back to past 3ms; '' when neither exists. */
function lemmaOf(binyan: Binyan, forms: any): string {
  if (binyan === 'pual' || binyan === 'hufal') return formOf(forms, 'past.3ms');
  return formOf(forms, 'infinitive') || formOf(forms, 'past.3ms');
}

/** Where a passive verb's meaning comes from: content/passive-translations. */
export interface PassiveSource { translations: Readonly<Record<string, string>>; unused: ReadonlySet<string> }
const PASSIVES: PassiveSource = { translations: PASSIVE_TRANSLATIONS, unused: UNUSED_PASSIVES };

/**
 * A passive verb's meaning: its written translation; for a form Hebrew barely uses, a line that says so and gives
 * the active verb; null when neither exists (the sync lists those).
 */
function passiveMeaning(slug: string, activeLemma: string, activeMeaning: string | null, passives: PassiveSource): string | null {
  if (passives.unused.has(slug)) return `rarely used; the passive of ${activeLemma}${activeMeaning ? ` — ${activeMeaning}` : ''}`;
  const written = passives.translations[slug];
  return written === undefined ? null : withoutGrammarLabels(written) || null;
}

export function buildRows(entries: PealimEntry[], pages: Map<string, PealimPage>, passives: PassiveSource = PASSIVES, source = VERB_SOURCE): BuildResult {
  const verbs: VerbRow[] = [];
  const forms: FormRow[] = [];
  const skipped: BuildResult['skipped'] = [];
  const untranslated: string[] = [];
  const meaningReport: MeaningReport = { missing: [], stale: [] };
  const coverage = Object.fromEntries(BINYANIM.map((b) => [b, { forms: 0, explained: 0 }])) as BuildResult['coverage'];
  const noteCoverage: BuildResult['noteCoverage'] = new Map();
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
    const activeLemma = lemmaOf(page.binyan, activeForms);
    if (activeLemma === '') {
      skipped.push({ slug: entry.slug, reason: 'no lemma' });
      continue;
    }
    const passiveForms = entry.data?.voices?.passive?.forms;
    const passiveBinyan = PASSIVE_OF[page.binyan];
    if (passiveForms && !passiveBinyan) {
      skipped.push({ slug: entry.slug, reason: `unexpected passive under ${page.binyan}` });
    }
    const passiveLemma = passiveForms && passiveBinyan ? lemmaOf(passiveBinyan, passiveForms) : '';
    if (passiveForms && passiveBinyan && passiveLemma === '') {
      skipped.push({ slug: entry.slug, reason: 'no lemma (passive voice)' });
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
    // Distinct sentences of this page: a page that repeats a note still counts each form once under it.
    const noteTexts = new Set(notes.map((n) => n.text));
    // An active meaning that leaned on a grammar label is replaced from content/active-translations;
    // a meaning that was only a label is no meaning: null, never ''.
    const activeMeaning = withoutGrammarLabels(ACTIVE_TRANSLATIONS[entry.slug] ?? entry.translation) || null;
    const addVoice = (voice: 'active' | 'passive', binyan: Binyan, src: any, lemma: string) => {
      const ref = `${entry.slug}:${voice}`;
      // Pealim has no meaning for a Pu'al/Huf'al: it comes from content/passive-translations.
      const translation = voice === 'active' ? activeMeaning : passiveMeaning(entry.slug, activeLemma, activeMeaning, passives);
      if (voice === 'passive' && translation === null) untranslated.push(entry.slug);
      const rare = voice === 'passive' && passives.unused.has(entry.slug);
      const meanings = translateVerb({ slug: entry.slug, voice, english: translation, rare, activeLemma, activeEnglish: activeMeaning }, source, meaningReport);
      const words = (lang: Lang, text: string | null) => (voice === 'active' && text !== null ? searchWords(text, lang) : null);
      verbs.push({
        ref, rootKey: key, binyan, voice, slug: entry.slug,
        activeRef: voice === 'passive' ? `${entry.slug}:active` : null,
        lemma, lemmaPlain: plain(lemma),
        translation,
        // Search by meaning stays on active verbs, as before.
        translationWords: words('en', translation),
        sourceUrl: entry.sourceUrl,
        meanings,
        meaningWords: { uk: words('uk', meanings.uk), ro: words('ro', meanings.ro) },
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
        // Normalized like `plain` (Pealim writes an imperative's everyday spelling with its `!`); none on the page -> plain.
        const everyday = plain(nfc(page.everyday[id] ?? '')) || p;
        forms.push({ verbRef: ref, slot, form, plain: p, everyday, breakdown });
        coverage[binyan].forms++;
        if (breakdown) coverage[binyan].explained++;
        for (const text of noteTexts) {
          const c = noteCoverage.get(text) ?? { forms: 0, explained: 0 };
          c.forms++;
          if (breakdown) c.explained++;
          noteCoverage.set(text, c);
        }
      }
    };

    addVoice('active', page.binyan, activeForms, activeLemma);
    if (passiveForms && passiveBinyan && passiveLemma !== '') addVoice('passive', passiveBinyan, passiveForms, passiveLemma);
  }

  const roots = [...rootMap.values()].map(({ row, binyanim }) => ({ ...row, binyanCount: binyanim.size }));
  return { roots, verbs, forms, skipped, untranslated, meanings: meaningReport, coverage, noteCoverage };
}
