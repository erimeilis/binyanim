import { BINYANIM } from '@/content/binyanim';
import { compareSlots } from '@/content/endings';
import { commentsByVerb } from '@/content/same-meaning';
import { SHAPES, shapeById, shapeOfWord } from '@/content/shapes';
import { noteText } from '@/content/text';
import { ACTIVE_VERSION_SQL, activeVersionSql } from '@/src/shared/dataVersion';
import { nfc } from '@/src/shared/hebrew';
import type { Lang } from '@/src/shared/lang';
import { masculinePlurals } from '@/src/shared/plural';
import { PRODUCTIVE_MIN } from '@/src/shared/productive';
import { shareSense } from '@/src/shared/senses';
import type { Binyan, FormSlot, FormView, RootCounts, RootListItem, RootNote, RootStats, RootView, ShapeCounts, ShapeView, VerbView, Voice } from '@/src/shared/types';
import { verbRef } from '@/src/shared/verbRef';
import { JOIN_WORD_ROOT, meaningColumns, unmarked, wordColumns, type Marked, type WordRow } from './sql';

interface RootRow { key: string; root: string; radicals: string; notes: string }
interface VerbRow extends Marked {
  id: number;
  binyan: Binyan;
  voice: Voice;
  slug: string;
  activeId: number | null;
  lemma: string;
  translation: string | null;
  sourceUrl: string;
}
interface FormRow { verbId: number; slot: FormSlot; form: string; everyday: string; breakdown: string | null }

/** The language of an answer, on it only when it is not English. */
const langOf = (lang: Lang): { lang?: Lang } => (lang === 'en' ? {} : { lang });

const COMMENTS = commentsByVerb();
/**
 * The comment on a verb that shares a meaning with another of its root. A group is joined over all languages, so in one
 * of them a verb of it can have a meaning of its own: there it gets no comment. Nor does one whose meaning is still the
 * English one: the comment is on meanings in the page's language.
 */
function commentOn(verb: VerbRow, verbs: readonly VerbRow[], lang: Lang): string | undefined {
  const group = COMMENTS.get(verbRef(verb.slug, verb.voice));
  if (!group || verb.english) return undefined;
  const others = verbs.filter((v) => v !== verb && !v.english && group.verbs.includes(verbRef(v.slug, v.voice)));
  return others.some((v) => shareSense(verb.translation, v.translation, lang)) ? group[lang] : undefined;
}

const formView = ({ slot, form, everyday, breakdown }: FormRow): FormView =>
  ({ slot, form, everyday, breakdown: breakdown === null ? null : (JSON.parse(breakdown) as FormView['breakdown']) });

function verbView(verb: VerbRow, verbs: readonly VerbRow[], forms: readonly FormRow[], lang: Lang): VerbView {
  const { activeId, ...row } = unmarked(verb);
  const active = verbs.find((v) => v.id === activeId);
  const comment = commentOn(verb, verbs, lang);
  return {
    ...row,
    activeLemma: active?.lemma ?? null,
    activeTranslation: active?.translation ?? null,
    ...(active?.english ? { activeEnglish: true } : {}),
    ...(comment ? { comment } : {}),
    forms: forms.toSorted((a, b) => compareSlots(a.slot, b.slot)).map(formView),
  };
}

/** A root's note in a language. Translated here, not in the data: breakdowns point at a note by its place in the list. */
function noteView(note: RootNote, lang: Lang): RootNote {
  const text = noteText(lang, note.text);
  return { ...note, text, ...(lang !== 'en' && text === note.text ? { english: true } : {}) };
}

export async function getRoot(db: D1Database, key: string, lang: Lang = 'en'): Promise<RootView | null> {
  const statements = [
    `SELECT key, root, radicals, notes FROM roots WHERE ${ACTIVE_VERSION_SQL} AND key = ?`,
    `SELECT id, binyan, voice, slug, active_verb_id AS activeId, lemma, ${meaningColumns(lang)}, source_url AS sourceUrl
     FROM verbs WHERE ${ACTIVE_VERSION_SQL} AND root_key = ? ORDER BY id`,
    `SELECT verb_id AS verbId, slot, form, everyday, breakdown FROM forms
     WHERE ${ACTIVE_VERSION_SQL} AND verb_id IN (SELECT id FROM verbs WHERE ${ACTIVE_VERSION_SQL} AND root_key = ?)`,
    `SELECT ${wordColumns(lang)} FROM words WHERE ${ACTIVE_VERSION_SQL} AND root_key = ? ORDER BY lemma`,
  ];
  // One batch runs as one SQLite transaction, so all four reads see the same active version even while a swap lands
  // (verb ids are reassigned per version, so mixing versions would attach forms to the wrong verbs).
  const answers = await db.batch(statements.map((sql) => db.prepare(sql).bind(nfc(key))));
  const [[root], verbs, forms, words] = answers.map(({ results }) => results) as [RootRow[], VerbRow[], FormRow[], WordRow[]];
  if (!root) return null;
  const formsOf = Map.groupBy(forms, (f) => f.verbId);
  return {
    ...langOf(lang),
    key: root.key,
    root: root.root,
    radicals: JSON.parse(root.radicals) as string[],
    notes: (JSON.parse(root.notes) as RootNote[]).map((n) => noteView(n, lang)),
    verbs: BINYANIM.flatMap(({ id }) => verbs.filter((v) => v.binyan === id)).map((v) => verbView(v, verbs, formsOf.get(v.id) ?? [], lang)),
    words: words.map(unmarked),
  };
}

/** How many words each shape of the wheel holds, and how many of its masculine nouns take a plural in ־וֹת. */
export async function shapeCounts(db: D1Database): Promise<ShapeCounts> {
  const { results } = await db
    .prepare(
      `SELECT pos, pattern, pattern_key AS patternKey, gender, plural
       FROM words WHERE ${ACTIVE_VERSION_SQL} AND pos IN ('noun', 'adjective') AND pattern IS NOT NULL`,
    )
    .all<Pick<WordRow, 'pos' | 'pattern' | 'patternKey' | 'gender' | 'plural'>>();
  const wordsOf = Map.groupBy(results, (w) => shapeOfWord(w)?.id);
  return Object.fromEntries(SHAPES.map(({ id }) => {
    const words = wordsOf.get(id) ?? [];
    const { all, ot } = masculinePlurals(words);
    return [id, { words: words.length, masculine: all, masculineOt: ot }];
  }));
}

/** The words of one shape of the wheel, by root and then by word. null when no shape has this id. */
export async function getShape(db: D1Database, id: string, lang: Lang = 'en'): Promise<ShapeView | null> {
  const shape = shapeById(id);
  if (!shape) return null;
  const marks = (values: readonly string[]) => values.map(() => '?').join(', ');
  // An empty IN () matches nothing, which is what a shape without nouns, or without adjectives, wants.
  const { results } = await db
    .prepare(
      `SELECT ${wordColumns(lang, 'w.')}, r.key AS rootKey, r.root
       FROM words w ${JOIN_WORD_ROOT}
       WHERE ${activeVersionSql('w.version')}
         AND ((w.pos = 'noun' AND w.pattern_key IN (${marks(shape.nouns)}))
           OR (w.pos = 'adjective' AND w.pattern IN (${marks(shape.adjectives)})))
       ORDER BY r.root, w.lemma, w.slug`,
    )
    .bind(...shape.nouns, ...shape.adjectives)
    .all<WordRow & { rootKey: string; root: string }>();
  return { ...langOf(lang), id, words: results.map(unmarked) };
}

/** The binyanim whose meaning stands for the whole root, most basic first; any other comes after them. */
const BASIC_BINYANIM: readonly Binyan[] = ['paal', 'piel', 'hifil', 'nifal'];
const BASIC_ORDER = `CASE v.binyan ${BASIC_BINYANIM.map((id, i) => `WHEN '${id}' THEN ${i}`).join(' ')} ELSE ${BASIC_BINYANIM.length} END`;

export async function listRoots(db: D1Database, letter: string, lang: Lang = 'en'): Promise<RootListItem[]> {
  const { results } = await db
    .prepare(
      `SELECT r.key, r.root, r.binyan_count AS binyanCount, ${meaningColumns(lang, 'basic.', 'meaning')}
       FROM roots r LEFT JOIN verbs basic ON basic.version = r.version AND basic.id = (
         SELECT v.id FROM verbs v
         WHERE v.version = r.version AND v.root_key = r.key AND v.voice = 'active' AND v.translation IS NOT NULL
         ORDER BY ${BASIC_ORDER}, v.id LIMIT 1)
       WHERE ${activeVersionSql('r.version')} AND r.first_letter = ? ORDER BY r.root`,
    )
    .bind(nfc(letter))
    .all<Omit<RootListItem, 'english'> & Marked>();
  return results.map(unmarked);
}

export async function rootStats(db: D1Database): Promise<RootStats> {
  const { results } = await db
    .prepare(
      `SELECT first_letter AS letter, COUNT(*) AS roots, SUM(binyan_count >= ?) AS productive
       FROM roots WHERE ${ACTIVE_VERSION_SQL} GROUP BY first_letter`,
    )
    .bind(PRODUCTIVE_MIN)
    .all<RootCounts & { letter: string }>();
  const total = (count: keyof RootCounts) => results.reduce((sum, row) => sum + row[count], 0);
  return {
    roots: total('roots'),
    productive: total('productive'),
    byLetter: Object.fromEntries(results.map(({ letter, ...counts }) => [letter, counts])),
  };
}
