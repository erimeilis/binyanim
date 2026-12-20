import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { noteLicence, noteModels } from '../../src/breakdown/breakdown';
import { rootRadicals } from '../../src/shared/hebrew';
import type { Binyan, RootNote } from '../../src/shared/types';
import { buildRows, type BuildResult, type PealimEntry } from './build-rows';
import { PEALIM_CONFIG, wranglerExec, type D1Exec } from './d1-exec';
import { emitDataSql, emitPageCacheSql, emitSwapSql } from './emit-sql';
import { parsePealimPage, withRadicals, type PealimPage } from './pealim-page';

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

async function readEntries(pealim: D1Exec, limit: number | null): Promise<PealimEntry[]> {
  const entries: PealimEntry[] = [];
  while (limit === null || entries.length < limit) {
    const size = limit === null ? BATCH : Math.min(BATCH, limit - entries.length);
    const rows = await pealim.query<EntryRow>(
      'pealim',
      `SELECT slug, root, translation, source_url, data FROM entries WHERE is_verb = 1 ORDER BY id LIMIT ${size} OFFSET ${entries.length}`,
    );
    for (const r of rows) {
      entries.push({ slug: r.slug, root: r.root, translation: r.translation, sourceUrl: r.source_url, data: typeof r.data === 'string' ? JSON.parse(r.data) : r.data });
    }
    if (rows.length < size) break;
  }
  return entries;
}

async function readCachedPages(binyanim: D1Exec): Promise<Map<string, PealimPage>> {
  const rows = await binyanim.query<PageRow>('binyanim', 'SELECT slug, binyan, root_notes, everyday FROM pealim_pages');
  return new Map(rows.map((r) => [r.slug, { binyan: r.binyan as Binyan | null, rootNotes: JSON.parse(r.root_notes), everyday: JSON.parse(r.everyday) }]));
}

async function activeVersion(binyanim: D1Exec): Promise<number> {
  const rows = await binyanim.query<{ value: string }>('binyanim', "SELECT value FROM meta WHERE key = 'active_version'");
  return rows.length === 0 ? 0 : Number(rows[0].value);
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

  let fetched = 0;
  const usable: PealimEntry[] = [];
  for (const entry of entries) {
    if (!pages.has(entry.slug)) {
      if (fetched > 0) await deps.sleep(opts.delayMs);
      let html: string;
      try {
        html = await fetchWithRetry(deps, entry.sourceUrl);
      } catch (err) {
        const status = statusOf(err);
        if (status === 404 || status === 410) {
          skipped.push({ slug: entry.slug, reason: `page ${status}` });
          fetched++;
          continue;
        }
        throw err;
      }
      const page = parsePealimPage(html);
      await deps.binyanim.query('binyanim', emitPageCacheSql(entry.slug, page, deps.now()).trim());
      pages.set(entry.slug, page);
      fetched++;
      deps.log(`fetched ${entry.slug} (${fetched})`);
    }
    usable.push(entry);
  }

  const result = buildRows(usable, pages);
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
  lines.push(`pages fetched ${fetched}, cached ${cached}`);

  if (opts.dryRun) {
    lines.push('dry run: nothing written');
    return { report: lines.join('\n'), version: null };
  }
  if (result.verbs.length === 0) throw new Error('refusing to publish an empty dataset');

  const version = (await activeVersion(deps.binyanim)) + 1;
  const dir = await mkdtemp(join(tmpdir(), 'binyanim-sync-'));
  const files = [...emitDataSql(result, version, opts.maxStatementsPerFile ?? MAX_STATEMENTS_PER_FILE), emitSwapSql(version)];
  for (const [i, sql] of files.entries()) {
    const file = join(dir, `${String(i).padStart(4, '0')}.sql`);
    await writeFile(file, sql);
    await deps.binyanim.execFile('binyanim', file);
  }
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
