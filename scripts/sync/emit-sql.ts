import { columnIn } from '@/src/shared/columns';
import { ACTIVE_VERSION_VALUE } from '@/src/shared/dataVersion';
import { OTHER_LANGS } from '@/src/shared/lang';
import type { BuildResult } from './build-rows';
import type { WordRow } from './build-words';
import type { Translated } from './meanings';
import type { PealimPage } from './pealim-page';
import { EMPTY_WORD_PAGE, type MissingStatus, type WordPage } from './word-page';

const DATA_TABLES = ['forms', 'verbs', 'roots', 'words'] as const;

/** A row to write: each column with its value. */
type Row = Readonly<Record<string, string | number | null>>;
export const sqlValue = (v: string | number | null): string => (typeof v === 'string' ? `'${v.replaceAll("'", "''")}'` : String(v ?? 'NULL'));
/** One column for each language besides English. */
export const inLangColumns = (column: string, values: Translated): Row => Object.fromEntries(OTHER_LANGS.map((lang) => [columnIn(column, lang), values[lang]]));

const insertSql = (table: string, row: Row): string =>
  `INSERT OR REPLACE INTO ${table} (${Object.keys(row).join(', ')}) VALUES (${Object.values(row).map(sqlValue).join(', ')})`;
export const updateSql = (table: string, row: Row, where: string): string =>
  `UPDATE ${table} SET ${Object.entries(row).map(([column, v]) => `${column} = ${sqlValue(v)}`).join(', ')} WHERE ${where}`;

/** Throws on the first key seen twice: INSERT OR REPLACE would keep one of the two rows and say nothing. */
function refuseDuplicates(table: string, keys: readonly string[]): void {
  if (new Set(keys).size === keys.length) return;
  throw new Error(`duplicate ${table} key ${keys.find((key, i) => keys.indexOf(key) !== i)}`);
}

/**
 * The statements that load one data version. They can run again after themselves, in whole or in batches, with the same
 * end state (the first ones clear the version, the rows are INSERT OR REPLACE on their primary keys), so a batch that
 * failed or whose answer was lost is simply run again.
 */
export function emitDataSql(result: BuildResult, version: number, words: readonly WordRow[] = []): string[] {
  if (!Number.isInteger(version)) throw new Error(`version must be an integer, got ${version}`);
  refuseDuplicates('roots', result.roots.map((r) => r.key));
  refuseDuplicates('verbs', result.verbs.map((v) => v.ref));
  refuseDuplicates('forms', result.forms.map((f) => `${f.verbRef} ${f.slot}`));
  refuseDuplicates('words', words.map((w) => w.slug));

  const ids = new Map(result.verbs.map((v, i) => [v.ref, i + 1]));
  const idOf = (ref: string): number => {
    const id = ids.get(ref);
    if (id === undefined) throw new Error(`unknown verb ref ${ref}`);
    return id;
  };

  return [
    ...DATA_TABLES.map((t) => `DELETE FROM ${t} WHERE version = ${version}`),
    ...result.roots.map((r) => insertSql('roots', {
      version, key: r.key, root: r.root, plain: r.plain, first_letter: r.firstLetter,
      radicals: JSON.stringify(r.radicals), notes: JSON.stringify(r.notes), binyan_count: r.binyanCount,
    })),
    ...result.verbs.map((v) => insertSql('verbs', {
      version, id: idOf(v.ref), root_key: v.rootKey, binyan: v.binyan, voice: v.voice, slug: v.slug,
      active_verb_id: v.activeRef === null ? null : idOf(v.activeRef),
      lemma: v.lemma, lemma_plain: v.lemmaPlain, translation: v.translation, translation_words: v.translationWords, source_url: v.sourceUrl,
      ...inLangColumns('translation', v.meanings), ...inLangColumns('translation_words', v.meaningWords),
    })),
    ...result.forms.map((f) => insertSql('forms', {
      version, verb_id: idOf(f.verbRef), slot: f.slot, form: f.form, plain: f.plain, everyday: f.everyday,
      breakdown: f.breakdown && JSON.stringify(f.breakdown),
    })),
    ...words.map((w) => insertSql('words', {
      version, slug: w.slug, root_key: w.rootKey, lemma: w.lemma, translation: w.translation,
      pos: w.pos, gender: w.gender, pattern: w.pattern, pattern_key: w.patternKey, source_url: w.sourceUrl, page_missing: Number(w.pageMissing),
      ...inLangColumns('translation', w.meanings), plural: w.plural,
      lemma_plain: w.lemmaPlain, translation_words: w.translationWords, ...inLangColumns('translation_words', w.meaningWords),
    })),
  ];
}

/**
 * One batch: switch the active version, then drop every older version. The switch happens only when that version
 * has verbs, and each delete runs only while that version is the active one, so a swap to a version that was
 * never loaded changes nothing. Newer versions stay: when this batch runs again after a lost answer, another sync may
 * already be loading the next version. The switch only moves forward: a run that finishes after a newer version went
 * live leaves that version active, and removes its own rows instead, which nothing would ever read.
 */
export function emitSwapSql(version: number): string[] {
  if (!Number.isInteger(version)) throw new Error(`version must be an integer, got ${version}`);
  const isActive = `${ACTIVE_VERSION_VALUE} = '${version}'`;
  const live = `COALESCE(CAST(${ACTIVE_VERSION_VALUE} AS INTEGER), 0)`;
  return [
    `INSERT OR REPLACE INTO meta (key, value)
     SELECT 'active_version', '${version}'
     WHERE EXISTS (SELECT 1 FROM verbs WHERE version = ${version}) AND ${live} <= ${version}`,
    ...DATA_TABLES.map((t) => `DELETE FROM ${t} WHERE version < ${version} AND ${isActive}`),
    ...DATA_TABLES.map((t) => `DELETE FROM ${t} WHERE version = ${version} AND ${live} > ${version}`),
  ];
}

export const emitPageCacheSql = (slug: string, page: PealimPage, nowMs: number): string =>
  insertSql('pealim_pages', { slug, binyan: page.binyan, root_notes: JSON.stringify(page.rootNotes), everyday: JSON.stringify(page.everyday), fetched_at: nowMs });

/** `plural_read`: the page was read by a parser that knows plurals (see readCachedWordPages). */
const wordPageRow = (slug: string, { pos, gender, pattern, patternKey, plural }: WordPage, nowMs: number): Row =>
  ({ slug, pos, gender, pattern, pattern_key: patternKey, fetched_at: nowMs, plural, plural_read: 1 });

export const emitWordPageCacheSql = (slug: string, page: WordPage, nowMs: number): string =>
  insertSql('pealim_word_pages', wordPageRow(slug, page, nowMs));

/** A word page that answered 404 or 410, cached with that status (see readCachedWordPages for how long it counts). */
export const emitWordPageMissingSql = (slug: string, status: MissingStatus, nowMs: number): string =>
  insertSql('pealim_word_pages', { ...wordPageRow(slug, EMPTY_WORD_PAGE, nowMs), missing_status: status });
