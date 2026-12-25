import type { D1Exec } from './d1-exec';

/** What a sync works with; the tests pass their own. */
export interface SyncDeps {
  pealim: D1Exec;
  binyanim: D1Exec;
  fetchPage(url: string): Promise<string>;
  sleep(ms: number): Promise<void>;
  now(): number;
  log(line: string): void;
}
export interface SyncOptions { delayMs: number; limit: number | null; dryRun: boolean; maxBatchBytes?: number }

const USER_AGENT = 'Mozilla/5.0 (compatible; Binyanim/1.0; +https://github.com/erimeilis/binyanim)';
const FETCH_TIMEOUT_MS = 30_000;

/** A page that answered with a failing status. */
export class HttpError extends Error {
  constructor(url: string, readonly status: number) {
    super(`GET ${url} returned ${status}`);
  }
  /** Too many requests, or trouble on the server's side: asking again later can help. */
  get passes(): boolean {
    return this.status === 429 || this.status >= 500;
  }
}

export async function httpFetchPage(url: string): Promise<string> {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!res.ok) throw new HttpError(url, res.status);
  return res.text();
}

export const MAX_ATTEMPTS = 6;
const FIRST_WAIT_MS = 5000;

/**
 * Runs something again after a failure, waiting twice as long each time, at most MAX_ATTEMPTS times. `beforeRetry` sees
 * the failure first; what it throws ends the attempts.
 */
export async function withRetry<T>(deps: SyncDeps, run: () => Promise<T>, beforeRetry?: (err: unknown, attempt: number) => void): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run();
    } catch (err) {
      if (attempt === MAX_ATTEMPTS) throw err;
      beforeRetry?.(err, attempt);
    }
    await deps.sleep(FIRST_WAIT_MS * 2 ** (attempt - 1));
  }
}
