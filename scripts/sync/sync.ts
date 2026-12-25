import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { buildRows } from './build-rows';
import { buildWords, wordRootKey } from './build-words';
import { batchStatements, cfExec, type Target } from './d1-exec';
import { httpFetchPage, MAX_ATTEMPTS, withRetry, type SyncDeps, type SyncOptions } from './deps';
import { emitDataSql, emitSwapSql } from './emit-sql';
import { loadMissingPages, VERB_PAGES, wordPageSource } from './load-pages';
import { meaningReport, WORD_SOURCE } from './meanings';
import { activeVersion, readCachedPages, readCachedWordPages, readEntries, readWordEntries, reserveVersion } from './read-db';
import { reportLines, type SyncResult } from './report';

const PEALIM_DICTIONARY = 'https://www.pealim.com/dict/';
const onPealim = (entry: { sourceUrl: string }): boolean => entry.sourceUrl.startsWith(PEALIM_DICTIONARY);

/** Reads Pealim's verbs and the words of their roots, fetching each page not cached yet, and builds the site's rows. */
async function readAndBuild(deps: SyncDeps, opts: SyncOptions): Promise<SyncResult> {
  const all = await readEntries(deps.pealim, opts.limit);
  const pages = await readCachedPages(deps.binyanim);
  const verbs = await loadMissingPages(deps, opts, all.filter(onPealim), pages, VERB_PAGES);
  const build = buildRows(verbs.usable, pages);

  const rootKeys = new Set(build.roots.map((r) => r.key));
  const wordEntries = (await readWordEntries(deps.pealim)).filter((w) => onPealim(w) && rootKeys.has(wordRootKey(w)));
  const cached = await readCachedWordPages(deps.binyanim, deps.now());
  const { count: wordPages } = await loadMissingPages(deps, opts, wordEntries, cached.pages, wordPageSource(cached.unrefreshed), verbs.count.fetched);
  const words = buildWords(wordEntries, cached.pages, rootKeys);

  const elsewhere = all.filter((e) => !onPealim(e)).map(({ slug }) => ({ slug, reason: `source url is not ${PEALIM_DICTIONARY}…` }));
  return {
    build, entries: verbs.usable, pages, skipped: [...elsewhere, ...verbs.skipped, ...build.skipped], verbPages: verbs.count,
    words, wordMeanings: meaningReport(words.map((w) => ({ key: w.slug, english: w.translation })), WORD_SOURCE), wordPages,
  };
}

const firstLine = (err: unknown): string => String(err instanceof Error ? err.message : err).split('\n')[0] ?? '';

/**
 * Loads the data as a new version and makes it the active one. Every batch ends in the same state however often it runs,
 * so a passing network error costs one batch, not the whole upload.
 */
async function publish(deps: SyncDeps, { build, words }: SyncResult, maxBatchBytes?: number): Promise<number> {
  const version = await reserveVersion(deps.binyanim);
  const batches = [...batchStatements(emitDataSql(build, version, words), maxBatchBytes), emitSwapSql(version)];
  for (const [i, batch] of batches.entries()) {
    await withRetry(deps, () => deps.binyanim.batch(batch), (err, attempt) =>
      deps.log(`data batch ${i + 1} of ${batches.length} failed (attempt ${attempt} of ${MAX_ATTEMPTS}), running it again: ${firstLine(err)}`));
  }
  const live = await activeVersion(deps.binyanim);
  // Either the swap found a newer version live and stepped aside, or a newer one went live right after it: the two look
  // the same from here, and in both this run's data is not what the site serves.
  if (live !== version) throw new Error(`version ${version} is not the active one: version ${live} is (another sync published it)`);
  return version;
}

export async function runSync(deps: SyncDeps, opts: SyncOptions): Promise<{ report: string; version: number | null }> {
  const result = await readAndBuild(deps, opts);
  const report = reportLines(result).join('\n');
  if (opts.dryRun) return { report: `${report}\ndry run: nothing written`, version: null };
  if (result.build.verbs.length === 0) throw new Error('refusing to publish an empty dataset');
  const version = await publish(deps, result, opts.maxBatchBytes);
  return { report: `${report}\nversion ${version} active`, version };
}

/** A flag's value as a whole number, `least` or more. */
function wholeNumber(flag: string, raw: string, least: number): number {
  const n = raw.trim() === '' ? NaN : Number(raw);
  if (!Number.isInteger(n) || n < least) throw new Error(`--${flag} must be a whole number, ${least} or more, got "${raw}"`);
  return n;
}

const HELP = 'usage: npm run sync -- --target=local|remote [--delay=ms] [--limit=n] [--dry-run]';

/** The flags of a run, or null when help was asked for; one that is unknown or wrong throws. */
export function readFlags(argv: string[]): (SyncOptions & { target: Target }) | null {
  const { values: { target, delay, limit, 'dry-run': dryRun, help } } = parseArgs({
    args: argv,
    options: {
      target: { type: 'string' },
      delay: { type: 'string', default: '3000' },
      limit: { type: 'string' },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean' },
    },
  });
  if (help) return null;
  if (target !== 'local' && target !== 'remote') throw new Error('--target=local|remote is required');
  if (limit !== undefined && target === 'remote' && !dryRun) throw new Error('--limit with --target=remote needs --dry-run (a limited run would publish a partial site)');
  return {
    target,
    delayMs: wholeNumber('delay', delay, 0),
    limit: limit === undefined ? null : wholeNumber('limit', limit, 1),
    dryRun,
  };
}

async function main(): Promise<void> {
  const flags = readFlags(process.argv.slice(2));
  if (flags === null) return console.log(HELP);
  const { report } = await runSync({
    pealim: cfExec('pealim', 'remote'),
    binyanim: cfExec('binyanim', flags.target),
    fetchPage: httpFetchPage,
    sleep,
    now: Date.now,
    log: console.log,
  }, flags);
  console.log(`\n${report}`);
}

if (import.meta.main) {
  main().catch((err: Error) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
