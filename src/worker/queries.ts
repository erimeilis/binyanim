import { BINYANIM } from '../../content/binyanim';
import { SLOTS } from '../../content/endings';
import { ACTIVE_VERSION_SQL, activeVersionSql } from '../../scripts/sync/emit-sql';
import { baseLetter, plain, withFinalLetters } from '../shared/hebrew';
import { LANGS, type Lang } from '../shared/lang';
import { searchWords } from '../shared/searchWords';
import { SAME_MEANING } from '../../content/same-meaning';
import { SHAPES, shapeById, shapeOfWord } from '../../content/shapes';
import { noteText } from '../../content/text';
import { pluralEnding } from '../shared/plural';
import { PRODUCTIVE_MIN } from '../shared/productive';
import { shareSense } from '../shared/senses';
import type { Binyan, Breakdown, Fallback, FormSlot, FormView, RootListItem, RootNote, RootStats, RootView, SearchHit, ShapeCounts, ShapeView, VerbView, WordView } from '../shared/types';

const MAX_HITS = 50;
const BINYAN_ORDER = new Map<string, number>(BINYANIM.map((b, i) => [b.id, i]));
const SLOT_ORDER = new Map<string, number>(SLOTS.map((s, i) => [s, i]));

/** SQL for a row's meaning in a language; one not translated yet is the English one. `table` is the alias with its dot. */
const MEANING: Record<Lang, (table: string) => string> = {
  en: (t) => `${t}translation`,
  uk: (t) => `COALESCE(${t}translation_uk, ${t}translation)`,
  ro: (t) => `COALESCE(${t}translation_ro, ${t}translation)`,
};
/** SQL for "this row's meaning is English for want of a translation" (0 or 1). */
const ENGLISH: Record<Lang, (table: string) => string> = {
  en: () => '0',
  uk: (t) => `(${t}translation_uk IS NULL AND ${t}translation IS NOT NULL)`,
  ro: (t) => `(${t}translation_ro IS NULL AND ${t}translation IS NOT NULL)`,
};
const COMMENTS = new Map(SAME_MEANING.flatMap((c) => c.verbs.map((verb) => [verb, c] as const)));
/**
 * The comment on a verb that shares a meaning with another of its root. A group is joined over all languages, so in one
 * of them a verb of it can have a meaning of its own: there it gets no comment. Nor does one whose meaning is still the
 * English one: the comment is on meanings in the page's language.
 */
function commentOn(verb: VerbRow, verbs: readonly VerbRow[], lang: Lang): string | undefined {
  const group = COMMENTS.get(`${verb.slug}:${verb.voice}`);
  const shares = !verb.english && verbs.some((v) => v !== verb && !v.english && group?.verbs.includes(`${v.slug}:${v.voice}`) && shareSense(verb.translation, v.translation, lang));
  return shares ? group?.[lang] : undefined;
}
const fallback = (row: { english: number | null }): Fallback => (row.english ? { english: true } : {});
/** The column a search by meaning looks in, spelled by `searchWords` of the same language. */
const WORDS_COLUMN: Record<Lang, string> = { en: 'translation_words', uk: 'translation_words_uk', ro: 'translation_words_ro' };

interface VerbRow {
  id: number;
  binyan: Binyan;
  voice: 'active' | 'passive';
  slug: string;
  active_verb_id: number | null;
  lemma: string;
  translation: string | null;
  english: number;
  source_url: string;
}
interface FormRow { verb_id: number; slot: FormSlot; form: string; everyday: string; breakdown: string | null }

interface RootRow { key: string; root: string; radicals: string; notes: string }
interface WordRow {
  slug: string; lemma: string; translation: string | null; english: number; pos: string | null; gender: WordView['gender'];
  pattern: string | null; pattern_key: string | null; source_url: string; page_missing: number; plural: string | null;
}

export async function getRoot(db: D1Database, key: string, lang: Lang = 'en'): Promise<RootView | null> {
  const k = key.normalize('NFC');
  // One batch runs as one SQLite transaction, so all four reads see the same active version even while a swap lands
  // (verb ids are reassigned per version, so mixing versions would attach forms to the wrong verbs).
  const [rootRes, verbRes, formRes, wordRes] = await db.batch<unknown>([
    db.prepare(`SELECT key, root, radicals, notes FROM roots WHERE ${ACTIVE_VERSION_SQL} AND key = ?`).bind(k),
    db
      .prepare(
        `SELECT id, binyan, voice, slug, active_verb_id, lemma, ${MEANING[lang]('')} AS translation, ${ENGLISH[lang]('')} AS english, source_url
         FROM verbs WHERE ${ACTIVE_VERSION_SQL} AND root_key = ?`,
      )
      .bind(k),
    db
      .prepare(
        `SELECT verb_id, slot, form, everyday, breakdown FROM forms
         WHERE ${ACTIVE_VERSION_SQL} AND verb_id IN (SELECT id FROM verbs WHERE ${ACTIVE_VERSION_SQL} AND root_key = ?)`,
      )
      .bind(k),
    db
      .prepare(
        `SELECT slug, lemma, ${MEANING[lang]('')} AS translation, ${ENGLISH[lang]('')} AS english, pos, gender, pattern, pattern_key, source_url, page_missing, plural FROM words
         WHERE ${ACTIVE_VERSION_SQL} AND root_key = ? ORDER BY lemma`,
      )
      .bind(k),
  ]);
  const root = (rootRes.results as RootRow[])[0];
  if (!root) return null;
  const verbRows = verbRes.results as VerbRow[];
  const formRows = formRes.results as FormRow[];
  verbRows.sort((a, b) => (BINYAN_ORDER.get(a.binyan) ?? 99) - (BINYAN_ORDER.get(b.binyan) ?? 99) || a.id - b.id);

  const formsByVerb = new Map<number, FormView[]>();
  for (const f of formRows) {
    const list = formsByVerb.get(f.verb_id) ?? [];
    list.push({ slot: f.slot, form: f.form, everyday: f.everyday, breakdown: f.breakdown === null ? null : (JSON.parse(f.breakdown) as Breakdown) });
    formsByVerb.set(f.verb_id, list);
  }
  const byId = new Map(verbRows.map((v) => [v.id, v]));

  const verbs: VerbView[] = verbRows.map((v) => {
    const comment = commentOn(v, verbRows, lang);
    const active = v.voice === 'passive' && v.active_verb_id !== null ? byId.get(v.active_verb_id) : undefined;
    return {
      id: v.id,
      binyan: v.binyan,
      voice: v.voice,
      slug: v.slug,
      lemma: v.lemma,
      translation: v.translation,
      ...fallback(v),
      activeLemma: active?.lemma ?? null,
      activeTranslation: active?.translation ?? null,
      ...(active?.english ? { activeEnglish: true as const } : {}),
      sourceUrl: v.source_url,
      ...(comment ? { comment } : {}),
      forms: (formsByVerb.get(v.id) ?? []).sort((a, b) => (SLOT_ORDER.get(a.slot) ?? 99) - (SLOT_ORDER.get(b.slot) ?? 99)),
    };
  });
  return {
    ...(lang === 'en' ? {} : { lang }),
    key: root.key,
    root: root.root,
    radicals: JSON.parse(root.radicals) as string[],
    // Translated here, not in the data: breakdowns point at a note by its place in this list.
    notes: (JSON.parse(root.notes) as RootNote[]).map((n) => {
      const text = noteText(lang, n.text);
      return { ...n, text, ...fallback({ english: Number(lang !== 'en' && text === n.text) }) };
    }),
    verbs,
    words: (wordRes.results as WordRow[]).map(wordView),
  };
}

const wordView = (w: WordRow): WordView => ({
  slug: w.slug,
  lemma: w.lemma,
  translation: w.translation,
  ...fallback(w),
  pos: w.pos,
  gender: w.gender,
  pattern: w.pattern,
  patternKey: w.pattern_key,
  sourceUrl: w.page_missing ? null : w.source_url,
  plural: w.plural,
});

/** How many words each shape of the wheel holds, and how many of its masculine nouns take a plural in ־וֹת. */
export async function shapeCounts(db: D1Database): Promise<ShapeCounts> {
  const { results } = await db
    .prepare(`SELECT pos, pattern, pattern_key, gender, plural FROM words WHERE ${ACTIVE_VERSION_SQL} AND pos IN ('noun', 'adjective') AND pattern IS NOT NULL`)
    .all<Pick<WordRow, 'pos' | 'pattern' | 'pattern_key' | 'gender' | 'plural'>>();
  const counts: ShapeCounts = Object.fromEntries(SHAPES.map((s) => [s.id, { words: 0, masculine: 0, masculineOt: 0 }]));
  for (const w of results) {
    const shape = shapeOfWord({ pos: w.pos, pattern: w.pattern, patternKey: w.pattern_key });
    if (!shape) continue;
    const count = counts[shape.id];
    count.words += 1;
    const ending = w.pos === 'noun' && w.gender === 'masculine' ? pluralEnding(w.plural) : null;
    if (ending) count.masculine += 1;
    if (ending === 'ot') count.masculineOt += 1;
  }
  return counts;
}

/** The words of one shape of the wheel, by root and then by word. null when no shape has this id. */
export async function getShape(db: D1Database, id: string, lang: Lang = 'en'): Promise<ShapeView | null> {
  const shape = shapeById(id);
  if (!shape) return null;
  const marks = (n: number) => Array.from({ length: n }, () => '?').join(', ');
  // An empty IN () matches nothing, which is what a shape without nouns, or without adjectives, wants.
  const { results } = await db
    .prepare(
      `SELECT w.slug, w.lemma, ${MEANING[lang]('w.')} AS translation, ${ENGLISH[lang]('w.')} AS english, w.pos, w.gender, w.pattern,
              w.pattern_key, w.source_url, w.page_missing, w.plural, r.key AS root_key, r.root
       FROM words w JOIN roots r ON r.version = w.version AND r.key = w.root_key
       WHERE ${activeVersionSql('w.version')}
         AND ((w.pos = 'noun' AND w.pattern_key IN (${marks(shape.nouns.length)}))
           OR (w.pos = 'adjective' AND w.pattern IN (${marks(shape.adjectives.length)})))
       ORDER BY r.root, w.lemma, w.slug`,
    )
    .bind(...shape.nouns, ...shape.adjectives)
    .all<WordRow & { root_key: string; root: string }>();
  return {
    ...(lang === 'en' ? {} : { lang }),
    id: shape.id,
    words: results.map((w) => ({ ...wordView(w), rootKey: w.root_key, root: w.root })),
  };
}

/** The binyanim whose meaning stands for the whole root, most basic first. */
const BASIC_BINYAN_ORDER = `CASE v.binyan WHEN 'paal' THEN 0 WHEN 'piel' THEN 1 WHEN 'hifil' THEN 2 WHEN 'nifal' THEN 3 ELSE 4 END`;

export async function listRoots(db: D1Database, letter: string, lang: Lang = 'en'): Promise<RootListItem[]> {
  const ofBasicVerb = (column: string) => `(SELECT ${column} FROM verbs v
              WHERE v.version = r.version AND v.root_key = r.key AND v.voice = 'active' AND v.translation IS NOT NULL
              ORDER BY ${BASIC_BINYAN_ORDER}, v.id LIMIT 1)`;
  const rows = (
    await db
      .prepare(
        `SELECT r.key, r.root, r.binyan_count,
           ${ofBasicVerb(MEANING[lang]('v.'))} AS meaning,
           ${lang === 'en' ? '0' : ofBasicVerb(ENGLISH[lang]('v.'))} AS english
         FROM roots r WHERE ${activeVersionSql('r.version')} AND r.first_letter = ? ORDER BY r.root`,
      )
      .bind(letter.normalize('NFC'))
      .all<{ key: string; root: string; binyan_count: number; meaning: string | null; english: number | null }>()
  ).results;
  return rows.map((r) => ({ key: r.key, root: r.root, binyanCount: r.binyan_count, meaning: r.meaning, ...fallback(r) }));
}

export async function rootStats(db: D1Database): Promise<RootStats> {
  const rows = (
    await db
      .prepare(
        `SELECT first_letter AS letter, COUNT(*) AS roots, SUM(binyan_count >= ?) AS productive
         FROM roots WHERE ${ACTIVE_VERSION_SQL} GROUP BY first_letter`,
      )
      .bind(PRODUCTIVE_MIN)
      .all<{ letter: string; roots: number; productive: number }>()
  ).results;
  const byLetter = Object.fromEntries(rows.map((r) => [r.letter, { roots: r.roots, productive: r.productive }]));
  return {
    roots: rows.reduce((n, r) => n + r.roots, 0),
    productive: rows.reduce((n, r) => n + r.productive, 0),
    byLetter,
  };
}

const escapeLike = (s: string): string => s.replace(/[\\%_]/g, (c) => '\\' + c);

interface HitRow {
  verb_id: number;
  slug: string;
  lemma: string;
  translation: string | null;
  english: number;
  binyan: Binyan;
  key: string;
  root: string;
  slot?: FormSlot;
}

const hitColumns = (lang: Lang): string => `v.id AS verb_id, v.slug, v.lemma, ${MEANING[lang]('v.')} AS translation, ${ENGLISH[lang]('v.')} AS english, v.binyan, r.key, r.root`;
const JOIN_ROOT = 'JOIN roots r ON r.version = v.version AND r.key = v.root_key';
const VERB_VERSION = activeVersionSql('v.version');
const FORM_VERSION = activeVersionSql('f.version');

/**
 * Form search; binds (spelling, standard spelling) twice. The version sits on `f` inside each OR arm, so SQLite can look
 * up both `idx_forms_everyday (version, everyday)` and `idx_forms_plain (version, plain)` without table statistics,
 * instead of walking every form of the active version.
 */
export const formSearchSql = (lang: Lang): string => `SELECT ${hitColumns(lang)}, f.slot FROM forms f
           JOIN verbs v ON v.version = f.version AND v.id = f.verb_id ${JOIN_ROOT}
           WHERE (${FORM_VERSION} AND f.everyday IN (?, ?)) OR (${FORM_VERSION} AND f.plain IN (?, ?))`;
const MAX_QUERY_CHARS = 100;
const MAX_WORDS = 8;
const MAX_LIKE_BYTES = 50; // D1 limit on a LIKE/GLOB pattern
const utf8Bytes = (s: string): number => new TextEncoder().encode(s).length;

const toHit = (row: HitRow, matched: SearchHit['matched']): SearchHit => ({
  key: row.key,
  root: row.root,
  binyan: row.binyan,
  verbId: row.verb_id,
  slug: row.slug,
  lemma: row.lemma,
  translation: row.translation,
  ...fallback(row),
  matched,
});

export async function search(db: D1Database, q: string, lang: Lang = 'en'): Promise<SearchHit[]> {
  const hits: SearchHit[] = [];
  const seen = new Set<number>();
  const add = (rows: HitRow[], matched: (r: HitRow) => SearchHit['matched']) => {
    for (const row of rows) {
      if (hits.length >= MAX_HITS) return;
      if (seen.has(row.verb_id)) continue;
      seen.add(row.verb_id);
      hits.push(toHit(row, matched(row)));
    }
  };

  q = q.trim();
  if (q.length > MAX_QUERY_CHARS) return [];

  const p = plain(q.replace(/[^֑-ׇא-ת]/g, ''));
  if (p !== '') {
    // The typed spelling, and its standard final-letter spelling (`דיברתמ` finds `דיברתם`); both are exact matches.
    const pf = withFinalLetters(p);
    const formRows = (await db.prepare(formSearchSql(lang)).bind(p, pf, p, pf).all<HitRow>()).results;
    formRows.sort((a, b) => a.verb_id - b.verb_id || (SLOT_ORDER.get(a.slot!) ?? 99) - (SLOT_ORDER.get(b.slot!) ?? 99));
    add(formRows, (r) => ({ kind: 'form', slot: r.slot }));

    if (hits.length < MAX_HITS) {
      const rootPlain = [...p].map(baseLetter).join('');
      const rootRows = (
        await db
          .prepare(
            `SELECT ${hitColumns(lang)} FROM verbs v ${JOIN_ROOT}
             WHERE ${VERB_VERSION} AND r.plain = ? ORDER BY v.id`,
          )
          .bind(rootPlain)
          .all<HitRow>()
      ).results;
      add(rootRows, () => ({ kind: 'root' }));
    }

    const lemmaPattern = escapeLike(p) + '%';
    if (hits.length < MAX_HITS && utf8Bytes(lemmaPattern) <= MAX_LIKE_BYTES) {
      const lemmaRows = (
        await db
          .prepare(
            `SELECT ${hitColumns(lang)} FROM verbs v ${JOIN_ROOT}
             WHERE ${VERB_VERSION} AND v.lemma_plain LIKE ? ESCAPE '\\' ORDER BY v.id`,
          )
          .bind(lemmaPattern)
          .all<HitRow>()
      ).results;
      add(lemmaRows, () => ({ kind: 'lemma' }));
    }
    return hits;
  }

  const lookup = (l: Lang): D1PreparedStatement[] => {
    const patterns = searchWords(q, l)
      .split(' ')
      .filter((w) => w !== '')
      .slice(0, MAX_WORDS)
      .map((w) => `% ${escapeLike(w)} %`)
      .filter((pattern) => utf8Bytes(pattern) <= MAX_LIKE_BYTES);
    if (patterns.length === 0) return [];
    const cond = patterns.map(() => `v.${WORDS_COLUMN[l]} LIKE ? ESCAPE '\\'`).join(' AND ');
    return [
      db
        .prepare(`SELECT ${hitColumns(lang)} FROM verbs v ${JOIN_ROOT} WHERE ${VERB_VERSION} AND ${cond} ORDER BY v.id LIMIT ${MAX_HITS}`)
        .bind(...patterns),
    ];
  };
  // One batch reads one data version: a sync's swap between the lookups would give the same verb two ids.
  const run = async (lookups: D1PreparedStatement[]) => {
    if (lookups.length === 0) return;
    for (const { results } of await db.batch<HitRow>(lookups)) add(results, () => ({ kind: 'translation' }));
  };
  // The visitor's language first, then English: it is what the page shows where a meaning is not translated yet.
  const own = [...new Set<Lang>([lang, 'en'])];
  await run(own.flatMap(lookup));
  // Only a word unknown there is looked up in the other languages: Romanian "face" is no answer to English "face".
  for (const other of LANGS.filter((l) => !own.includes(l))) {
    if (hits.length > 0) break;
    await run(lookup(other));
    for (const hit of hits) hit.lang = other;
  }
  return hits;
}
