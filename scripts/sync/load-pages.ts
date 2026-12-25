import type { KnownWordPage } from './build-words';
import { HttpError, withRetry, type SyncDeps, type SyncOptions } from './deps';
import { emitPageCacheSql, emitWordPageCacheSql, emitWordPageMissingSql } from './emit-sql';
import { parsePealimPage, type PealimPage } from './pealim-page';
import { EMPTY_WORD_PAGE, isMissing, parseWordPage, type MissingStatus } from './word-page';

/** An entry left out of the site, and why. */
export interface Skipped { slug: string; reason: string }
/** How many pages a run fetched, and how many it had already. */
export interface PageCount { fetched: number; cached: number }

/** How one kind of Pealim page (a verb's, a word's) is read and cached. */
interface PageSource<P> {
  parse: (html: string) => P;
  cacheSql: (slug: string, page: P, nowMs: number) => string;
  /** When given, a 404/410 page is cached with its status (`sql`) and its item kept with `page`; otherwise it is skipped. */
  missing?: { page: (status: MissingStatus) => P; sql: (slug: string, status: MissingStatus, nowMs: number) => string };
  /**
   * When it gives a page for what was just parsed (null: the page answered 404), that page stands and the cache is
   * left as it was, so a later run fetches again.
   */
  instead?: (slug: string, parsed: P | null) => P | undefined;
}

export const VERB_PAGES: PageSource<PealimPage> = { parse: parsePealimPage, cacheSql: emitPageCacheSql };

/** Word pages; `unrefreshed` holds what the cache says of the nouns fetched again only for their plural. */
export const wordPageSource = (unrefreshed: ReadonlyMap<string, KnownWordPage>): PageSource<KnownWordPage> => ({
  parse: parseWordPage,
  cacheSql: emitWordPageCacheSql,
  // A word whose page is missing (404/410) still has its lemma, meaning and root: it is kept, without page details.
  missing: { page: (status) => ({ ...EMPTY_WORD_PAGE, missing: status }), sql: emitWordPageMissingSql },
  // Such a noun's page that now reads as nothing (an error page served as 200) or answers 404 (which can pass): what the
  // cache said of it stands, without a plural, and the next run asks again. A 410 is gone for good and is cached as
  // missing, like any other.
  instead: (slug, parsed) => (parsed === null || parsed.pos === null ? unrefreshed.get(slug) : undefined),
});

/** The page's HTML, or the status that says it is not there; any other failure throws. */
const fetchHtml = (deps: SyncDeps, url: string): Promise<string | MissingStatus> =>
  withRetry(deps, () => deps.fetchPage(url), (err) => {
    if (!(err instanceof HttpError && err.passes)) throw err;
  }).catch((err: unknown) => {
    if (err instanceof HttpError && isMissing(err.status)) return err.status;
    throw err;
  });

interface Item { slug: string; sourceUrl: string }

/** Writes to the page cache. A dry run writes nothing; one failed write is run again, or it would end a run of thousands of fetches. */
async function cachePage(deps: SyncDeps, { dryRun }: SyncOptions, sql: string): Promise<void> {
  if (!dryRun) await withRetry(deps, () => deps.binyanim.query(sql));
}

/** What a page gave: `read` tells one that came from one that stands for it. `skip`: the reason to leave its item out. */
type Loaded<P> = { page: P; read: boolean } | { skip: string };

/** Fetch, parse and cache one page. */
async function loadPage<P>(deps: SyncDeps, opts: SyncOptions, { slug, sourceUrl }: Item, source: PageSource<P>): Promise<Loaded<P>> {
  const html = await fetchHtml(deps, sourceUrl);
  if (typeof html !== 'string') return missingPage(deps, opts, slug, source, html);
  const parsed = source.parse(html);
  const kept = source.instead?.(slug, parsed);
  if (kept === undefined) await cachePage(deps, opts, source.cacheSql(slug, parsed, deps.now()));
  return { page: kept ?? parsed, read: true };
}

/** A page that answered 404 or 410: what its source keeps for it. */
async function missingPage<P>(deps: SyncDeps, opts: SyncOptions, slug: string, source: PageSource<P>, status: MissingStatus): Promise<Loaded<P>> {
  const kept = status === 404 ? source.instead?.(slug, null) : undefined;
  if (kept !== undefined) return { page: kept, read: false };
  if (!source.missing) return { skip: `page ${status}` };
  await cachePage(deps, opts, source.missing.sql(slug, status, deps.now()));
  return { page: source.missing.page(status), read: false };
}

/**
 * Load the page of every item not in `pages` yet (in place), one request at a time with the delay between fetches. A
 * failure stops the sync; the cache keeps what was fetched, so a rerun resumes. `alreadyFetched` counts fetches made
 * before, so the delay also separates two calls.
 */
export async function loadMissingPages<T extends Item, P>(
  deps: SyncDeps, opts: SyncOptions, items: readonly T[], pages: Map<string, P>, source: PageSource<P>, alreadyFetched = 0,
): Promise<{ usable: T[]; skipped: Skipped[]; count: PageCount }> {
  const toFetch = items.filter(({ slug }) => !pages.has(slug));
  const skipped: Skipped[] = [];
  for (const [i, item] of toFetch.entries()) {
    const before = alreadyFetched + i;
    if (before > 0) await deps.sleep(opts.delayMs);
    const loaded = await loadPage(deps, opts, item, source);
    if ('skip' in loaded) {
      skipped.push({ slug: item.slug, reason: loaded.skip });
    } else {
      pages.set(item.slug, loaded.page);
      if (loaded.read) deps.log(`fetched ${item.slug} (${before + 1})`);
    }
  }
  return {
    usable: items.filter(({ slug }) => pages.has(slug)),
    skipped,
    count: { fetched: toFetch.length, cached: items.length - toFetch.length },
  };
}
