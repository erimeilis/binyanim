import { found } from '@/src/shared/found';
import { ACTIVE_VERSION_VALUE } from '@/src/shared/dataVersion';
import type { PealimEntry } from './build-rows';
import type { KnownWordPage, WordEntry } from './build-words';
import type { D1Exec } from './d1-exec';
import type { PealimPage } from './pealim-page';
import type { MissingStatus, WordPage } from './word-page';

const ROWS_PER_READ = 200;

/** The rows of a Pealim SELECT (written without LIMIT/OFFSET), read in parts; at most `limit` of them. */
async function readInParts<T>(pealim: D1Exec, select: string, limit = Infinity): Promise<T[]> {
  const rows: T[] = [];
  while (rows.length < limit) {
    const size = Math.min(ROWS_PER_READ, limit - rows.length);
    const part = await pealim.query<T>(`${select} LIMIT ${size} OFFSET ${rows.length}`);
    rows.push(...part);
    if (part.length < size) break;
  }
  return rows;
}

export async function readEntries(pealim: D1Exec, limit: number | null): Promise<PealimEntry[]> {
  const rows = await readInParts<Omit<PealimEntry, 'data'> & { data: string }>(
    pealim,
    'SELECT slug, root, translation, source_url AS sourceUrl, data FROM entries WHERE is_verb = 1 ORDER BY id',
    limit ?? undefined,
  );
  return rows.map((r) => ({ ...r, data: JSON.parse(r.data) as PealimEntry['data'] }));
}

/**
 * Every non-verb Pealim entry that has a root (nouns, adjectives, adverbs, …). An entry with any conjugation (`voices`,
 * e.g. a passive-only verb) is a verb whatever its is_verb says, and is not read. Which root a word belongs to is
 * decided after, by wordRootKey, the same in full and limited runs: raw root strings differ in spelling.
 */
export const readWordEntries = (pealim: D1Exec): Promise<WordEntry[]> =>
  readInParts(
    pealim,
    `SELECT slug, root, lemma, translation, source_url AS sourceUrl, json_extract(data, '$.inflectionKind') AS kind
     FROM entries
     WHERE is_verb = 0 AND json_extract(data, '$.voices') IS NULL AND root IS NOT NULL AND root <> ''
     ORDER BY id`,
  );

export async function readCachedPages(binyanim: D1Exec): Promise<Map<string, PealimPage>> {
  const rows = await binyanim.query<Pick<PealimPage, 'binyan'> & { slug: string; notes: string; everyday: string }>(
    'SELECT slug, binyan, root_notes AS notes, everyday FROM pealim_pages',
  );
  return new Map(rows.map((r) => [r.slug, { binyan: r.binyan, rootNotes: JSON.parse(r.notes) as PealimPage['rootNotes'], everyday: JSON.parse(r.everyday) as PealimPage['everyday'] }]));
}

/** How long a cached 404 word page counts before a sync asks for it again; a 410 counts for good. */
const MISSING_PAGE_RECHECK_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * The cached word pages. `pages` need no fetch: a page that was read, and one known to be missing. `unrefreshed` are the
 * noun pages cached before plurals were read: they are fetched once more, and what they said stands if the new page
 * cannot be read. A page that was read as nothing (no part of speech) is in neither, so the next run fetches it again.
 */
export async function readCachedWordPages(binyanim: D1Exec, nowMs: number): Promise<Record<'pages' | 'unrefreshed', Map<string, KnownWordPage>>> {
  const missing = `(missing_status = 410 OR (missing_status = 404 AND fetched_at > ${nowMs - MISSING_PAGE_RECHECK_MS}))`;
  const rows = await binyanim.query<WordPage & { slug: string; missing: MissingStatus | null; stale: number }>(
    `SELECT slug, pos, gender, pattern, pattern_key AS patternKey, plural, missing_status AS missing,
            pos = 'noun' AND plural_read = 0 AND ${missing} IS NOT TRUE AS stale
     FROM pealim_word_pages
     WHERE pos IS NOT NULL OR ${missing}`,
  );
  const pagesOf = (own: typeof rows) =>
    new Map(own.map(({ slug, stale: _stale, missing: status, ...page }) => [slug, status === null ? page : { ...page, missing: status }]));
  return { pages: pagesOf(rows.filter((r) => !r.stale)), unrefreshed: pagesOf(rows.filter((r) => r.stale)) };
}

const ACTIVE = `CAST(COALESCE(${ACTIVE_VERSION_VALUE}, '0') AS INTEGER)`;

/** The version of the data the site shows; 0 before the first sync. */
export async function activeVersion(binyanim: D1Exec): Promise<number> {
  const [row] = await binyanim.query<{ version: number }>(`SELECT ${ACTIVE} AS version`);
  return found(row, 'the active data version').version;
}

/**
 * A data version no other run has or will get: one statement raises the `staging_version` counter of `meta` past the
 * active version and its own last value, and returns it. Two syncs at once therefore load different versions, and a
 * data batch run again can never write into a version that is live or that another run is loading. A number taken by
 * a run that failed stays unused; its rows go with the next swap.
 */
export async function reserveVersion(binyanim: D1Exec): Promise<number> {
  const [row] = await binyanim.query<{ version: number }>(
    `INSERT INTO meta (key, value) VALUES ('staging_version', CAST(${ACTIVE} + 1 AS TEXT))
     ON CONFLICT(key) DO UPDATE SET value = CAST(MAX(CAST(value AS INTEGER), ${ACTIVE}) + 1 AS TEXT)
     RETURNING CAST(value AS INTEGER) AS version`,
  );
  if (!row) throw new Error('could not reserve a data version');
  return row.version;
}
