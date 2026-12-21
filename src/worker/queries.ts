import { BINYANIM } from '../../content/binyanim';
import { SLOTS } from '../../content/endings';
import { ACTIVE_VERSION_SQL, activeVersionSql } from '../../scripts/sync/emit-sql';
import { baseLetter, plain, withFinalLetters } from '../shared/hebrew';
import { PRODUCTIVE_MIN } from '../shared/productive';
import type { Binyan, Breakdown, FormSlot, FormView, RootListItem, RootNote, RootStats, RootView, SearchHit, VerbView, WordView } from '../shared/types';

const MAX_HITS = 50;
const BINYAN_ORDER = new Map<string, number>(BINYANIM.map((b, i) => [b.id, i]));
const SLOT_ORDER = new Map<string, number>(SLOTS.map((s, i) => [s, i]));

interface VerbRow {
  id: number;
  binyan: Binyan;
  voice: 'active' | 'passive';
  slug: string;
  active_verb_id: number | null;
  lemma: string;
  translation: string | null;
  source_url: string;
}
interface FormRow { verb_id: number; slot: FormSlot; form: string; everyday: string; breakdown: string | null }

interface RootRow { key: string; root: string; radicals: string; notes: string }
interface WordRow {
  slug: string; lemma: string; translation: string | null; pos: string | null; gender: WordView['gender'];
  pattern: string | null; pattern_key: string | null; source_url: string; page_missing: number;
}

export async function getRoot(db: D1Database, key: string): Promise<RootView | null> {
  const k = key.normalize('NFC');
  // One batch runs as one SQLite transaction, so all four reads see the same active version even while a swap lands
  // (verb ids are reassigned per version, so mixing versions would attach forms to the wrong verbs).
  const [rootRes, verbRes, formRes, wordRes] = await db.batch<unknown>([
    db.prepare(`SELECT key, root, radicals, notes FROM roots WHERE ${ACTIVE_VERSION_SQL} AND key = ?`).bind(k),
    db
      .prepare(
        `SELECT id, binyan, voice, slug, active_verb_id, lemma, translation, source_url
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
        `SELECT slug, lemma, translation, pos, gender, pattern, pattern_key, source_url, page_missing FROM words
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
    const active = v.voice === 'passive' && v.active_verb_id !== null ? byId.get(v.active_verb_id) : undefined;
    return {
      id: v.id,
      binyan: v.binyan,
      voice: v.voice,
      slug: v.slug,
      lemma: v.lemma,
      translation: v.translation,
      activeLemma: active?.lemma ?? null,
      activeTranslation: active?.translation ?? null,
      sourceUrl: v.source_url,
      forms: (formsByVerb.get(v.id) ?? []).sort((a, b) => (SLOT_ORDER.get(a.slot) ?? 99) - (SLOT_ORDER.get(b.slot) ?? 99)),
    };
  });
  return {
    key: root.key,
    root: root.root,
    radicals: JSON.parse(root.radicals) as string[],
    notes: JSON.parse(root.notes) as RootNote[],
    verbs,
    words: (wordRes.results as WordRow[]).map((w) => ({
      slug: w.slug,
      lemma: w.lemma,
      translation: w.translation,
      pos: w.pos,
      gender: w.gender,
      pattern: w.pattern,
      patternKey: w.pattern_key,
      sourceUrl: w.page_missing ? null : w.source_url,
    })),
  };
}

/** The binyanim whose meaning stands for the whole root, most basic first. */
const BASIC_BINYAN_ORDER = `CASE v.binyan WHEN 'paal' THEN 0 WHEN 'piel' THEN 1 WHEN 'hifil' THEN 2 WHEN 'nifal' THEN 3 ELSE 4 END`;

export async function listRoots(db: D1Database, letter: string): Promise<RootListItem[]> {
  const rows = (
    await db
      .prepare(
        `SELECT r.key, r.root, r.binyan_count,
           (SELECT v.translation FROM verbs v
              WHERE v.version = r.version AND v.root_key = r.key AND v.voice = 'active' AND v.translation IS NOT NULL
              ORDER BY ${BASIC_BINYAN_ORDER}, v.id LIMIT 1) AS meaning
         FROM roots r WHERE ${activeVersionSql('r.version')} AND r.first_letter = ? ORDER BY r.root`,
      )
      .bind(letter.normalize('NFC'))
      .all<{ key: string; root: string; binyan_count: number; meaning: string | null }>()
  ).results;
  return rows.map((r) => ({ key: r.key, root: r.root, binyanCount: r.binyan_count, meaning: r.meaning }));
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
  binyan: Binyan;
  key: string;
  root: string;
  slot?: FormSlot;
}

const HIT_COLUMNS = 'v.id AS verb_id, v.slug, v.lemma, v.translation, v.binyan, r.key, r.root';
const JOIN_ROOT = 'JOIN roots r ON r.version = v.version AND r.key = v.root_key';
const VERB_VERSION = activeVersionSql('v.version');
const FORM_VERSION = activeVersionSql('f.version');

/**
 * Form search; binds (spelling, standard spelling) twice. The version sits on `f` inside each OR arm, so SQLite can look
 * up both `idx_forms_everyday (version, everyday)` and `idx_forms_plain (version, plain)` without table statistics,
 * instead of walking every form of the active version.
 */
export const FORM_SEARCH_SQL = `SELECT ${HIT_COLUMNS}, f.slot FROM forms f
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
  matched,
});

export async function search(db: D1Database, q: string): Promise<SearchHit[]> {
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
    const formRows = (await db.prepare(FORM_SEARCH_SQL).bind(p, pf, p, pf).all<HitRow>()).results;
    formRows.sort((a, b) => a.verb_id - b.verb_id || (SLOT_ORDER.get(a.slot!) ?? 99) - (SLOT_ORDER.get(b.slot!) ?? 99));
    add(formRows, (r) => ({ kind: 'form', slot: r.slot }));

    if (hits.length < MAX_HITS) {
      const rootPlain = [...p].map(baseLetter).join('');
      const rootRows = (
        await db
          .prepare(
            `SELECT ${HIT_COLUMNS} FROM verbs v ${JOIN_ROOT}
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
            `SELECT ${HIT_COLUMNS} FROM verbs v ${JOIN_ROOT}
             WHERE ${VERB_VERSION} AND v.lemma_plain LIKE ? ESCAPE '\\' ORDER BY v.id`,
          )
          .bind(lemmaPattern)
          .all<HitRow>()
      ).results;
      add(lemmaRows, () => ({ kind: 'lemma' }));
    }
    return hits;
  }

  const patterns = q
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter((w) => w !== '')
    .slice(0, MAX_WORDS)
    .map((w) => `% ${escapeLike(w)} %`)
    .filter((pattern) => utf8Bytes(pattern) <= MAX_LIKE_BYTES);
  if (patterns.length === 0) return [];
  const cond = patterns.map(() => `v.translation_words LIKE ? ESCAPE '\\'`).join(' AND ');
  const rows = (
    await db
      .prepare(`SELECT ${HIT_COLUMNS} FROM verbs v ${JOIN_ROOT} WHERE ${VERB_VERSION} AND ${cond} ORDER BY v.id`)
      .bind(...patterns)
      .all<HitRow>()
  ).results;
  add(rows, () => ({ kind: 'translation' }));
  return hits;
}
