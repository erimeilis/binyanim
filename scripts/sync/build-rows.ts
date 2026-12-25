import { found } from '@/src/shared/found';
import { binyanById } from '@/content/binyanim';
import { personOf, SLOTS, tenseOf, type PersonKey } from '@/content/endings';
import { ACTIVE_TRANSLATIONS } from '@/content/active-translations';
import { PASSIVE_TRANSLATIONS, UNUSED_PASSIVES } from '@/content/passive-translations';
import { TEXT } from '@/content/text';
import { breakDown } from '@/src/breakdown/breakdown';
import type { Lang } from '@/src/shared/lang';
import { searchWordsOrNull } from '@/src/shared/searchWords';
import { baseLetter, nfc, plain, rootKey, rootPlain, rootRadicals } from '@/src/shared/hebrew';
import { BINYAN_IDS, type Binyan, type Breakdown, type FormSlot, type RootNote, type Tense, type Voice } from '@/src/shared/types';
import { verbRef } from '@/src/shared/verbRef';
import { inEachLang, meaningReport, translateVerb, VERB_SOURCE, type MeaningReport, type Translated } from './meanings';
import { binyanFromLabel, cellId, withRadicals, type PealimPage } from './pealim-page';

/** A verb's forms as Pealim stores them: the infinitive, and by tense and person the others. */
type StoredForms = { infinitive?: string } & Partial<Record<Exclude<Tense, 'infinitive'>, Partial<Record<PersonKey, string>>>>;
interface StoredVoice { binyan?: string | null; forms?: StoredForms }

export interface PealimEntry {
  slug: string; root: string; translation: string; sourceUrl: string;
  data: { voices?: Partial<Record<Voice, StoredVoice>> };
}
export interface RootRow { key: string; root: string; plain: string; firstLetter: string; radicals: string[]; notes: RootNote[]; binyanCount: number }
export interface VerbRow {
  ref: string; rootKey: string; binyan: Binyan; voice: Voice; slug: string; activeRef: string | null;
  lemma: string; lemmaPlain: string; translation: string | null; translationWords: string | null; sourceUrl: string;
  /** The meaning in the other languages; null where content/meanings has none yet. */
  meanings: Translated;
  meaningWords: Translated;
}
export interface FormRow { verbRef: string; slot: FormSlot; form: string; plain: string; everyday: string; breakdown: Breakdown | null }
/** How many forms there are, and how many of them the engine explained. */
interface Coverage { forms: number; explained: number }
export interface BuildResult {
  roots: RootRow[]; verbs: VerbRow[]; forms: FormRow[]; skipped: { slug: string; reason: string }[];
  /** Slugs whose passive verb is in neither PASSIVE_TRANSLATIONS nor UNUSED_PASSIVES of content/passive-translations. */
  untranslated: string[];
  /** Verbs whose meaning in another language is missing or was written for another English meaning. */
  meanings: MeaningReport;
  coverage: Record<Binyan, Coverage>;
  /** Per root-note sentence: the forms of every verb whose own page carries that note, and how many got a breakdown. */
  noteCoverage: Map<string, Coverage>;
}

/** The passive binyan Pealim lists inside an active verb's entry; it gives a Nif'al verb an entry of its own. */
const PASSIVE_OF: Partial<Record<Binyan, Binyan>> = { piel: 'pual', hifil: 'hufal' };

function formOf(forms: StoredForms, slot: FormSlot): string {
  const tense = tenseOf(slot);
  const person = personOf(slot);
  return nfc((tense === 'infinitive' || !person ? forms.infinitive : forms[tense]?.[person]) ?? '');
}

/** The infinitive, or without one the past 3ms ("he"); '' when neither exists. A binyan with no infinitive (Pu'al, Huf'al) has the past. */
const lemmaOf = (binyan: Binyan, forms: StoredForms): string =>
  (binyanById(binyan).display.infinitive && formOf(forms, 'infinitive')) || formOf(forms, 'past.3ms');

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

/** Where a passive verb's meaning comes from: content/passive-translations. */
interface PassiveSource { translations: Readonly<Record<string, string>>; unused: ReadonlySet<string> }
const PASSIVES: PassiveSource = { translations: PASSIVE_TRANSLATIONS, unused: UNUSED_PASSIVES };

/**
 * A passive verb's meaning: its written translation; for a form Hebrew barely uses, a line that says so and gives
 * the active verb; null when neither exists (the sync lists those).
 */
function passiveMeaning(slug: string, active: { lemma: string; english: string | null }, passives: PassiveSource): string | null {
  if (passives.unused.has(slug)) return TEXT.en.meaning.rarelyUsed(active.lemma, active.english);
  return withoutGrammarLabels(passives.translations[slug] ?? '') || null;
}

/** The words a search by meaning finds a verb by: active verbs only. */
export const verbSearchWords = (voice: Voice, meaning: string | null, lang: Lang): string | null =>
  (voice === 'active' ? searchWordsOrNull(meaning, lang) : null);

/** One voice of an entry: a verb of its own on the site. */
interface EntryVoice { voice: Voice; binyan: Binyan; forms: StoredForms; lemma: string }

/** The verb of a stored voice; none without a binyan, forms or a lemma. */
function entryVoice(voice: Voice, binyan: Binyan | null | undefined, forms: StoredForms | undefined): EntryVoice | null {
  const lemma = binyan && forms && lemmaOf(binyan, forms);
  return lemma ? { voice, binyan, forms, lemma } : null;
}

/** The reason of the first check that failed. */
const firstFailed = (checks: readonly [failed: boolean, reason: string][]): string | undefined => checks.find(([failed]) => failed)?.[1];

/** The verbs of an entry, the active one first, or none; and why one was left out. */
function voicesOf(entry: PealimEntry, page: PealimPage | undefined): { voices: EntryVoice[]; reason?: string } {
  const { active, passive } = entry.data.voices ?? {};
  const label = page?.binyan;
  const stored = active?.binyan ? binyanFromLabel(active.binyan) : label;
  const activeVerb = entryVoice('active', label, active?.forms);
  const reason = firstFailed([
    [!label, 'no binyan label'],
    [stored !== label, `label mismatch: stored ${stored ?? active?.binyan}, page ${label}`],
    [!active?.forms, 'no active forms'],
    [!activeVerb, 'no lemma'],
  ]);
  if (reason || !activeVerb) return { voices: [], reason };

  const binyan = PASSIVE_OF[activeVerb.binyan];
  const passiveVerb = entryVoice('passive', binyan, passive?.forms);
  return {
    voices: passiveVerb ? [activeVerb, passiveVerb] : [activeVerb],
    reason: firstFailed([
      [!!passive?.forms && !binyan, `unexpected passive under ${activeVerb.binyan}`],
      [!!passive?.forms && !passiveVerb, 'no lemma (passive voice)'],
    ]),
  };
}

/** An entry with a verb on the site, and what its page says of its root. */
interface SiteEntry { entry: PealimEntry; page: PealimPage; voices: EntryVoice[]; root: string; radicals: string[]; notes: RootNote[] }

function siteEntry(entry: PealimEntry, page: PealimPage, voices: EntryVoice[]): SiteEntry {
  const root = nfc(entry.root);
  const radicals = rootRadicals(root);
  // Fresh and cached pages alike: the radical comes from the note text and this root's radical count.
  return { entry, page, voices, root, radicals, notes: withRadicals(page.rootNotes, radicals.length) };
}

/** The first of each group of items with the same key, in their order. */
const firstOfEach = <T>(items: readonly T[], keyOf: (item: T) => string): T[] => [...Map.groupBy(items, keyOf).values()].flatMap((group) => group.slice(0, 1));

/** A root from the entries that have it: as the first one spells it, with the notes of every page once each. */
function rootRow(key: string, entries: readonly SiteEntry[]): RootRow {
  const { root, radicals } = found(entries[0], `an entry of ${key}`);
  return {
    key, root, plain: rootPlain(root), firstLetter: baseLetter(radicals[0] ?? ''), radicals,
    notes: firstOfEach(entries.flatMap((e) => e.notes), (note) => note.text),
    binyanCount: new Set(entries.flatMap((e) => e.voices.map((v) => v.binyan))).size,
  };
}

/** Pealim's meaning, or the one in content/active-translations where Pealim's leaned on a grammar label; one that was only a label is none. */
const activeMeaning = ({ slug, translation }: PealimEntry): string | null => withoutGrammarLabels(ACTIVE_TRANSLATIONS[slug] ?? translation) || null;

function verbRow({ entry, voices, root }: SiteEntry, { voice, binyan, lemma }: EntryVoice, passives: PassiveSource, source: typeof VERB_SOURCE): VerbRow {
  const { slug, sourceUrl } = entry;
  const passive = voice === 'passive';
  const active = { lemma: found(voices[0], `the verb of ${slug}`).lemma, english: activeMeaning(entry) };
  const translation = passive ? passiveMeaning(slug, active, passives) : active.english;
  const meanings = translateVerb({ slug, voice, english: translation, rare: passive && passives.unused.has(slug), active }, source);
  return {
    ref: verbRef(slug, voice), rootKey: rootKey(root), binyan, voice, slug,
    activeRef: passive ? verbRef(slug, 'active') : null,
    lemma, lemmaPlain: plain(lemma),
    translation, translationWords: verbSearchWords(voice, translation, 'en'),
    sourceUrl,
    meanings, meaningWords: inEachLang((lang) => verbSearchWords(voice, meanings[lang], lang)),
  };
}

/** The engine numbers the notes of the verb's own page; the site shows the root's merged list. */
const onRootNotes = (breakdown: Breakdown, pageNotes: readonly RootNote[], rootNotes: readonly RootNote[]): Breakdown => ({
  ...breakdown,
  changes: breakdown.changes.map((c) => {
    const note = c.noteIndex === null ? undefined : pageNotes[c.noteIndex];
    return note ? { ...c, noteIndex: rootNotes.findIndex((n) => n.text === note.text) } : c;
  }),
});

function formRows({ entry, page, radicals, notes }: SiteEntry, { voice, binyan, forms }: EntryVoice, rootNotes: readonly RootNote[]): FormRow[] {
  const written = SLOTS.map((slot) => ({ slot, form: formOf(forms, slot) })).filter(({ form }) => form !== '');
  return written.map(({ slot, form }) => {
    const breakdown = breakDown(form, slot, binyan, radicals, notes);
    return {
      verbRef: verbRef(entry.slug, voice), slot, form, plain: plain(form),
      // Normalized like `plain` (Pealim writes an imperative's everyday spelling with its `!`); none on the page -> plain.
      everyday: plain(page.everyday[cellId(slot, voice)] ?? '') || plain(form),
      breakdown: breakdown && onRootNotes(breakdown, notes, rootNotes),
    };
  });
}

const coverageOf = (forms: readonly FormRow[]): Coverage => ({ forms: forms.length, explained: forms.filter((f) => f.breakdown).length });

export function buildRows(entries: PealimEntry[], pages: Map<string, PealimPage>, passives = PASSIVES, source = VERB_SOURCE): BuildResult {
  const read = entries.map((entry) => ({ entry, page: pages.get(entry.slug), ...voicesOf(entry, pages.get(entry.slug)) }));
  const onSite = read.flatMap(({ entry, page, voices }) => (page && voices.length > 0 ? [siteEntry(entry, page, voices)] : []));
  const roots = new Map([...Map.groupBy(onSite, (e) => rootKey(e.root))].map(([key, own]) => [key, rootRow(key, own)]));

  const built = onSite.flatMap((entry) => entry.voices.map((voice) => {
    const verb = verbRow(entry, voice, passives, source);
    return { verb, forms: formRows(entry, voice, found(roots.get(verb.rootKey), verb.rootKey).notes), notes: entry.notes };
  }));
  const verbs = built.map(({ verb }) => verb);
  const passiveVerbs = verbs.filter((v) => v.voice === 'passive');
  // Distinct sentences of a page: one that repeats a note still counts each form once under it.
  const explainedBy = built.flatMap(({ notes, forms }) => [...new Set(notes.map((n) => n.text))].map((text) => ({ text, forms })));
  const formsIn = (own: readonly { forms: FormRow[] }[]) => coverageOf(own.flatMap(({ forms }) => forms));
  return {
    roots: [...roots.values()],
    verbs,
    forms: built.flatMap(({ forms }) => forms),
    skipped: read.flatMap(({ entry, reason }) => (reason ? [{ slug: entry.slug, reason }] : [])),
    untranslated: passiveVerbs.filter((v) => v.translation === null).map((v) => v.slug),
    // A barely used passive takes its line from the active verb, which reports its own gap.
    meanings: meaningReport(
      verbs.filter((v) => v.voice === 'active' || !passives.unused.has(v.slug)).map((v) => ({ key: v.ref, english: v.translation })),
      source,
    ),
    coverage: Object.fromEntries(BINYAN_IDS.map((id) => [id, formsIn(built.filter(({ verb }) => verb.binyan === id))])) as BuildResult['coverage'],
    noteCoverage: new Map([...Map.groupBy(explainedBy, ({ text }) => text)].map(([text, own]) => [text, formsIn(own)])),
  };
}
