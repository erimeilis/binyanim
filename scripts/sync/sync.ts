import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { noteLicence, noteModels } from '../../src/breakdown/breakdown';
import { rootRadicals } from '../../src/shared/hebrew';
import type { Binyan, RootNote } from '../../src/shared/types';
import { buildRows, type BuildResult, type PealimEntry } from './build-rows';
import { PEALIM_CONFIG, wranglerExec, type D1Exec } from './d1-exec';
import { buildWords, wordRootKey, type KnownWordPage, type WordEntry } from './build-words';
import { emptyReport, meaningLines } from './meanings';
import { sameMeaningLines } from './same-meaning';
import { emitDataSql, emitPageCacheSql, emitSwapSql, emitWordPageCacheSql, emitWordPageMissingSql } from './emit-sql';
import { parsePealimPage, withRadicals, type PealimPage } from './pealim-page';
import { EMPTY_WORD_PAGE, parseWordPage, type WordPage } from './word-page';

export interface SyncDeps {
  pealim: D1Exec;
  binyanim: D1Exec;
  fetchPage(url: string): Promise<string>;
  sleep(ms: number): Promise<void>;
  now(): number;
  log(line: string): void;
}
export interface SyncOptions { delayMs: number; limit: number | null; dryRun: boolean; maxStatementsPerFile?: number }

export const USER_AGENT = 'Mozilla/5.0 (compatible; Binyanim/1.0; +https://github.com/erimeilis/binyanim)';
const PEALIM_URL_PREFIX = 'https://www.pealim.com/dict/';
const BATCH = 200;
const MAX_STATEMENTS_PER_FILE = 500;
const MAX_ATTEMPTS = 6;
const BACKOFF_BASE_MS = 5000;
const FETCH_TIMEOUT_MS = 30000;

// Copied from the pealim worker's scripts/scrape-lib.ts.
export const shouldRetryStatus = (status: number): boolean => status === 429 || status >= 500;
export const backoffMs = (attempt: number, baseMs: number, maxMs = 10 * 60 * 1000): number => Math.min(baseMs * 2 ** attempt, maxMs);

interface EntryRow { slug: string; root: string; translation: string; source_url: string; data: string }
interface PageRow { slug: string; binyan: string | null; root_notes: string; everyday: string }

/** Every row of a Pealim SELECT (written without LIMIT/OFFSET), read in batches; at most `limit` rows when given. */
async function readBatched<R, T>(pealim: D1Exec, select: string, toItem: (row: R) => T, limit: number | null = null): Promise<T[]> {
  const items: T[] = [];
  while (limit === null || items.length < limit) {
    const size = limit === null ? BATCH : Math.min(BATCH, limit - items.length);
    const rows = await pealim.query<R>('pealim', `${select} LIMIT ${size} OFFSET ${items.length}`);
    for (const r of rows) items.push(toItem(r));
    if (rows.length < size) break;
  }
  return items;
}

const readEntries = (pealim: D1Exec, limit: number | null): Promise<PealimEntry[]> =>
  readBatched<EntryRow, PealimEntry>(
    pealim,
    'SELECT slug, root, translation, source_url, data FROM entries WHERE is_verb = 1 ORDER BY id',
    (r) => ({ slug: r.slug, root: r.root, translation: r.translation, sourceUrl: r.source_url, data: typeof r.data === 'string' ? JSON.parse(r.data) : r.data }),
    limit,
  );

interface WordEntryRow { slug: string; root: string; lemma: string; translation: string; source_url: string; kind: string | null }

/**
 * Every non-verb Pealim entry that has a root (nouns, adjectives, adverbs, …), read in batches. An entry with any
 * conjugation (`voices`, e.g. a passive-only verb) is a verb whatever its is_verb says, and is not read. Which root a word
 * belongs to is decided after, by wordRootKey, the same in full and limited runs: raw root strings differ in spelling.
 */
const readWordEntries = (pealim: D1Exec): Promise<WordEntry[]> =>
  readBatched<WordEntryRow, WordEntry>(
    pealim,
    "SELECT slug, root, lemma, translation, source_url, json_extract(data, '$.inflectionKind') AS kind FROM entries WHERE is_verb = 0 AND json_extract(data, '$.voices') IS NULL AND root IS NOT NULL AND root <> '' ORDER BY id",
    (r) => ({ slug: r.slug, root: r.root, lemma: r.lemma, translation: r.translation, sourceUrl: r.source_url, kind: r.kind }),
  );

/** How long a cached 404 word page counts before a sync asks for it again; a 410 counts for good. */
const MISSING_PAGE_RECHECK_MS = 30 * 24 * 60 * 60 * 1000;

async function readCachedWordPages(binyanim: D1Exec, nowMs: number): Promise<{ pages: Map<string, KnownWordPage>; unrefreshed: Map<string, KnownWordPage> }> {
  const rows = await binyanim.query<{ slug: string; pos: string | null; gender: WordPage['gender']; pattern: string | null; pattern_key: string | null; plural: string | null; missing_status: 404 | 410 | null; hit: number }>(
    'binyanim',
    // A page read as nothing (no part of speech) is not a cache hit: the next run fetches it again. Nor is a noun page
    // cached before plurals were read (plural_read 0): it is fetched once more. A missing one is a hit, a 410 for good
    // and a 404 for MISSING_PAGE_RECHECK_MS.
    // A noun page still to be fetched for its plural (hit 0) is read too: what it said stands if the new page cannot be read.
    `SELECT slug, pos, gender, pattern, pattern_key, plural, missing_status,
            ((pos IS NOT NULL AND (pos <> 'noun' OR plural_read = 1)) OR missing_status = 410 OR (missing_status = 404 AND fetched_at > ${nowMs - MISSING_PAGE_RECHECK_MS})) AS hit
     FROM pealim_word_pages
     WHERE pos IS NOT NULL OR missing_status = 410 OR (missing_status = 404 AND fetched_at > ${nowMs - MISSING_PAGE_RECHECK_MS})`,
  );
  const page = (r: (typeof rows)[number]): [string, KnownWordPage] => [
    r.slug,
    { pos: r.pos, gender: r.gender, pattern: r.pattern, patternKey: r.pattern_key, plural: r.plural, ...(r.missing_status === null ? {} : { missing: r.missing_status }) },
  ];
  return { pages: new Map(rows.filter((r) => r.hit).map(page)), unrefreshed: new Map(rows.filter((r) => !r.hit).map(page)) };
}

async function readCachedPages(binyanim: D1Exec): Promise<Map<string, PealimPage>> {
  const rows = await binyanim.query<PageRow>('binyanim', 'SELECT slug, binyan, root_notes, everyday FROM pealim_pages');
  return new Map(rows.map((r) => [r.slug, { binyan: r.binyan as Binyan | null, rootNotes: JSON.parse(r.root_notes), everyday: JSON.parse(r.everyday) }]));
}

async function activeVersion(binyanim: D1Exec): Promise<number> {
  const rows = await binyanim.query<{ value: string }>('binyanim', "SELECT value FROM meta WHERE key = 'active_version'");
  return rows.length === 0 ? 0 : Number(rows[0].value);
}

/**
 * A data version no other run has or will get: one statement raises the `staging_version` counter of `meta` past the
 * active version and its own last value, and returns it. Two syncs at once therefore load different versions, and a
 * data file run again can never write into a version that is live or that another run is loading. A number taken by
 * a run that failed stays unused; its rows go with the next swap.
 */
async function reserveVersion(binyanim: D1Exec): Promise<number> {
  const live = "CAST(COALESCE((SELECT value FROM meta WHERE key = 'active_version'), '0') AS INTEGER)";
  const rows = await binyanim.query<{ value: string }>(
    'binyanim',
    `INSERT INTO meta (key, value) VALUES ('staging_version', CAST(${live} + 1 AS TEXT)) ON CONFLICT(key) DO UPDATE SET value = CAST(MAX(CAST(value AS INTEGER), ${live}) + 1 AS TEXT) RETURNING value`,
  );
  const version = Number(rows[0]?.value);
  if (!Number.isInteger(version) || version < 1) throw new Error(`could not reserve a data version: got ${JSON.stringify(rows)}`);
  return version;
}

const statusOf = (err: unknown): number | null => (err as { status?: number }).status ?? null;

async function fetchWithRetry(deps: SyncDeps, url: string): Promise<string> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await deps.fetchPage(url);
    } catch (err) {
      const status = statusOf(err);
      if (status === null || !shouldRetryStatus(status) || attempt + 1 >= MAX_ATTEMPTS) throw err;
    }
    await deps.sleep(backoffMs(attempt, BACKOFF_BASE_MS));
  }
}

/**
 * Run one idempotent D1 write (a page cache INSERT OR REPLACE), retrying any failure with the fetch backoff: a wrangler
 * call can hit a passing network error, and one lost write must not end a run of thousands of fetches.
 */
async function writeWithRetry(deps: SyncDeps, sql: string): Promise<void> {
  for (let attempt = 0; ; attempt++) {
    try {
      await deps.binyanim.query('binyanim', sql);
      return;
    } catch (err) {
      if (attempt + 1 >= MAX_ATTEMPTS) throw err;
    }
    await deps.sleep(backoffMs(attempt, BACKOFF_BASE_MS));
  }
}

/**
 * Run one data file, again after any failure, with the fetch backoff: every file of emitDataSql and emitSwapSql ends
 * in the same state however often it runs, so a passing network error costs one file, not the whole upload.
 */
async function execFileWithRetry(deps: SyncDeps, file: string): Promise<void> {
  for (let attempt = 0; ; attempt++) {
    try {
      await deps.binyanim.execFile('binyanim', file);
      return;
    } catch (err) {
      if (attempt + 1 >= MAX_ATTEMPTS) throw err;
      deps.log(`data file ${basename(file)} failed (attempt ${attempt + 1} of ${MAX_ATTEMPTS}), running it again: ${firstLine(err)}`);
    }
    await deps.sleep(backoffMs(attempt, BACKOFF_BASE_MS));
  }
}

const firstLine = (err: unknown): string => (err instanceof Error ? err.message : String(err)).split('\n')[0];

/** The real fetchPage: GET with the project User-Agent; a failing status throws an error carrying `status`. */
export async function httpFetchPage(url: string): Promise<string> {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, redirect: 'follow', signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!res.ok) throw Object.assign(new Error(`GET ${url} returned ${res.status}`), { status: res.status });
  return res.text();
}

function noteLines(entries: PealimEntry[], pages: Map<string, PealimPage>, coverage: BuildResult['noteCoverage']): string[] {
  const byText = new Map<string, { note: RootNote; radicals: number; roots: Set<string> }>();
  for (const e of entries) {
    const count = rootRadicals(e.root.normalize('NFC')).length;
    for (const note of withRadicals(pages.get(e.slug)?.rootNotes ?? [], count)) {
      const acc = byText.get(note.text) ?? { note, radicals: count, roots: new Set<string>() };
      acc.roots.add(e.root);
      byText.set(note.text, acc);
    }
  }
  const lines: string[] = [];
  let nothing = 0;
  for (const [text, { note, radicals, roots }] of byText) {
    const licence = [...noteLicence(note, radicals), ...noteModels(note, radicals)];
    if (licence.length === 0) nothing++;
    const c = coverage.get(text) ?? { forms: 0, explained: 0 };
    lines.push(`note "${text}": roots ${roots.size}, licenses ${licence.length ? licence.join('/') : 'nothing'}, explained ${c.explained}/${c.forms}`);
  }
  lines.push(`notes that license nothing: ${nothing}`);
  return lines;
}

/**
 * Fetch, parse and cache the page of every item not in `pages` yet (in place), one request at a time with the delay
 * between fetches. A 404/410 page skips its item; any other failure stops the sync (the cache keeps what was fetched,
 * so a rerun resumes). `alreadyFetched` counts fetches made before, so the delay also separates two calls.
 */
async function fetchMissingPages<T extends { slug: string; sourceUrl: string }, P>(
  deps: SyncDeps,
  opts: SyncOptions,
  items: readonly T[],
  pages: Map<string, P>,
  parsePage: (html: string) => P,
  cacheSql: (slug: string, page: P, nowMs: number) => string,
  skipped: { slug: string; reason: string }[],
  alreadyFetched = 0,
  /** When given, a 404/410 page is cached with its status (`sql`) and its item kept with `page`; otherwise it is skipped. */
  missing?: { page: (status: 404 | 410) => P; sql: (slug: string, status: 404 | 410, nowMs: number) => string },
  /**
   * When it gives a page for what was just parsed (null: the page answered 404), that page stands and the cache is
   * left as it was, so a later run fetches again.
   */
  instead?: (slug: string, parsed: P | null) => P | undefined,
) {
  let fetched = 0;
  const usable: T[] = [];
  for (const item of items) {
    if (!pages.has(item.slug)) {
      if (fetched + alreadyFetched > 0) await deps.sleep(opts.delayMs);
      let html: string;
      try {
        html = await fetchWithRetry(deps, item.sourceUrl);
      } catch (err) {
        const status = statusOf(err);
        const kept = status === 404 ? instead?.(item.slug, null) : undefined;
        if (kept !== undefined) {
          pages.set(item.slug, kept);
          fetched++;
          usable.push(item);
          continue;
        }
        if ((status === 404 || status === 410) && missing) {
          if (!opts.dryRun) await writeWithRetry(deps, missing.sql(item.slug, status, deps.now()).trim());
          pages.set(item.slug, missing.page(status));
          fetched++;
          usable.push(item);
          continue;
        }
        if (status === 404 || status === 410) {
          skipped.push({ slug: item.slug, reason: `page ${status}` });
          fetched++;
          continue;
        }
        throw err;
      }
      const parsed = parsePage(html);
      const kept = instead?.(item.slug, parsed);
      const page = kept ?? parsed;
      // A dry run writes nothing, the page cache included.
      if (!opts.dryRun && kept === undefined) await writeWithRetry(deps, cacheSql(item.slug, page, deps.now()).trim());
      pages.set(item.slug, page);
      fetched++;
      deps.log(`fetched ${item.slug} (${fetched + alreadyFetched})`);
    }
    usable.push(item);
  }
  return { usable, fetched };
}

export async function runSync(deps: SyncDeps, opts: SyncOptions): Promise<{ report: string; version: number | null }> {
  const all = await readEntries(deps.pealim, opts.limit);
  const pages = await readCachedPages(deps.binyanim);
  const skipped: { slug: string; reason: string }[] = [];
  const entries: PealimEntry[] = [];
  for (const e of all) {
    if (e.sourceUrl.startsWith(PEALIM_URL_PREFIX)) entries.push(e);
    else skipped.push({ slug: e.slug, reason: `source url is not ${PEALIM_URL_PREFIX}…` });
  }
  const cached = entries.filter((e) => pages.has(e.slug)).length;

  const verbFetch = await fetchMissingPages(deps, opts, entries, pages, parsePealimPage, emitPageCacheSql, skipped);
  const usable = verbFetch.usable;

  const result = buildRows(usable, pages);

  // Words (nouns, adjectives, …) of the roots just built: each word page is fetched once and cached like verb pages.
  const rootKeys = new Set(result.roots.map((r) => r.key));
  const wordEntries = (await readWordEntries(deps.pealim)).filter(
    (w) => w.sourceUrl.startsWith(PEALIM_URL_PREFIX) && rootKeys.has(wordRootKey(w)),
  );
  const { pages: wordPages, unrefreshed } = await readCachedWordPages(deps.binyanim, deps.now());
  const wordsCached = wordEntries.filter((w) => wordPages.has(w.slug)).length;
  const wordFetch = await fetchMissingPages(deps, opts, wordEntries, wordPages, parseWordPage, emitWordPageCacheSql, skipped, verbFetch.fetched, {
    page: (status) => ({ ...EMPTY_WORD_PAGE, missing: status }),
    sql: emitWordPageMissingSql,
  },
  // A noun fetched again only for its plural, whose page now reads as nothing (an error page served as 200) or answers
  // 404 (which can pass): what the cache said of it stands, without a plural, and the next run asks again. A 410 is
  // gone for good and is cached as missing, like any other.
  (slug, parsed) => (parsed === null || parsed.pos === null ? unrefreshed.get(slug) : undefined));
  // A word whose page is missing (404/410) still has its lemma, meaning and root: it is kept, without page details.
  const wordMeanings = emptyReport();
  const words = buildWords(wordEntries, wordPages, rootKeys, wordMeanings);
  const lines: string[] = [];
  for (const [binyan, c] of Object.entries(result.coverage)) {
    const verbs = result.verbs.filter((v) => v.binyan === binyan).length;
    const pct = c.forms === 0 ? 0 : Math.round((100 * c.explained) / c.forms);
    lines.push(`${binyan}: verbs ${verbs}, forms ${c.forms}, explained ${c.explained} (${pct}%)`);
  }
  lines.push(...noteLines(usable, pages, result.noteCoverage));
  for (const s of [...skipped, ...result.skipped]) lines.push(`skipped ${s.slug}: ${s.reason}`);
  for (const slug of result.untranslated) lines.push(`no passive translation ${slug}: add it to content/passive-translations.ts`);
  lines.push(`passive verbs without a translation: ${result.untranslated.length}`);
  lines.push(...meaningLines('verb', result.meanings), ...meaningLines('word', wordMeanings));
  lines.push(...sameMeaningLines(result.verbs));
  lines.push(`pages fetched ${verbFetch.fetched}, cached ${cached}`);
  lines.push(`words ${words.length} (${words.filter((w) => w.pos !== null).length} with a part of speech); word pages fetched ${wordFetch.fetched}, cached ${wordsCached}`);

  if (opts.dryRun) {
    lines.push('dry run: nothing written');
    return { report: lines.join('\n'), version: null };
  }
  if (result.verbs.length === 0) throw new Error('refusing to publish an empty dataset');

  const version = await reserveVersion(deps.binyanim);
  const dir = await mkdtemp(join(tmpdir(), 'binyanim-sync-'));
  const files = [...emitDataSql(result, version, opts.maxStatementsPerFile ?? MAX_STATEMENTS_PER_FILE, words), emitSwapSql(version)];
  for (const [i, sql] of files.entries()) {
    const file = join(dir, `${String(i).padStart(4, '0')}.sql`);
    await writeFile(file, sql);
    await execFileWithRetry(deps, file);
  }
  const live = await activeVersion(deps.binyanim);
  // Either the swap found a newer version live and stepped aside, or a newer one went live right after it: the two look
  // the same from here, and in both this run's data is not what the site serves.
  if (live !== version) throw new Error(`version ${version} is not the active one: version ${live} is (another sync published it)`);
  lines.push(`version ${version} active`);
  return { report: lines.join('\n'), version };
}

function numericFlag(args: Map<string, string>, name: string, fallback: number): number {
  const raw = args.get(name);
  if (raw === undefined) return fallback;
  if (raw.trim() === '') throw new Error(`--${name} requires a value (got empty string)`);
  const n = Number(raw);
  if (Number.isNaN(n)) throw new Error(`--${name} must be a number, got "${raw}"`);
  return n;
}

const KNOWN_FLAGS = new Set(['target', 'delay', 'limit', 'dry-run', 'help']);

export interface CliArgs extends SyncOptions { target: 'local' | 'remote' }

export function parseArgs(argv: string[]): CliArgs {
  const args = new Map(argv.map((a) => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=')] as [string, string]; }));
  for (const k of args.keys()) if (!KNOWN_FLAGS.has(k)) throw new Error(`unknown flag --${k}`);
  const target = args.get('target');
  if (target !== 'local' && target !== 'remote') throw new Error('--target=local|remote is required');
  const delayMs = numericFlag(args, 'delay', 3000);
  if (!Number.isInteger(delayMs) || delayMs < 0) throw new Error(`--delay must be a non-negative integer, got "${args.get('delay')}"`);
  const limit = args.has('limit') ? numericFlag(args, 'limit', 0) : null;
  if (limit !== null && (!Number.isInteger(limit) || limit < 1)) throw new Error(`--limit must be a positive integer, got "${args.get('limit')}"`);
  const dryRun = args.has('dry-run');
  if (limit !== null && target === 'remote' && !dryRun) throw new Error('--limit with --target=remote needs --dry-run (a limited run would publish a partial site)');
  return { target, delayMs, limit, dryRun };
}

const HELP = 'usage: npm run sync -- --target=local|remote [--delay=ms] [--limit=n] [--dry-run]';

/** `--help` in any form (`--help`, `--help=…`) only prints the usage; it never runs the sync. */
export const wantsHelp = (argv: string[]): boolean => argv.some((a) => a === '--help' || a.startsWith('--help='));

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  if (wantsHelp(argv)) { console.log(HELP); return; }
  const cli = parseArgs(argv);
  const deps: SyncDeps = {
    pealim: wranglerExec('remote', { readOnly: true, config: PEALIM_CONFIG }),
    binyanim: wranglerExec(cli.target),
    fetchPage: httpFetchPage,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    now: () => Date.now(),
    log: (line) => console.log(line),
  };
  const { report } = await runSync(deps, cli);
  console.log('\n' + report);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => { console.error(err instanceof Error ? err.message : err); process.exit(1); });
}
