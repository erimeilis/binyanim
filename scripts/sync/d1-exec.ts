import { execFile, type ExecException } from 'node:child_process';
import { promisify } from 'node:util';
import config from '@/cloudflare.config';
import { found } from '@/src/shared/found';

/** The site's own database, and `pealim`, the DikDuk project's, which is only read. */
export type Db = 'binyanim' | 'pealim';
/** The database on this computer, or the live one. */
export type Target = 'local' | 'remote';

/** One database. */
export interface D1Exec {
  query<T>(sql: string): Promise<T[]>;
  /** Runs these statements in one call, so all or none; batchStatements makes groups that fit one. */
  batch(statements: readonly string[]): Promise<void>;
}

/** Runs a command; the tests pass a recording fake. */
type Runner = (cmd: string, args: string[]) => Promise<{ stdout: string }>;
const MAX_OUTPUT_BYTES = 256 * 1024 * 1024;
const runCommand: Runner = (cmd, args) => promisify(execFile)(cmd, args, { maxBuffer: MAX_OUTPUT_BYTES });

/** What one call runs: a query, or a batch of statements. */
type Mode = { sql: string } | { batch: readonly string[] };

/** The argv after `npx` for one `cf d1 raw` call. Without `--local`, cf runs against the remote database. */
export const cfArgs = (target: Target, id: string, mode: Mode): string[] => [
  'cf', 'd1', 'raw', id,
  ...(target === 'local' ? ['--local'] : []),
  ...('sql' in mode ? ['--sql', mode.sql] : ['--batch', batchJson(mode.batch)]),
];

const batchJson = (statements: readonly string[]): string => JSON.stringify(statements.map((sql) => ({ sql })));

/** One SELECT, with at most one `;` at its very end, and no comment that could hide another statement. */
const SINGLE_SELECT = /^\s*SELECT\b(?:(?!--|\/\*)[^;])*;?\s*$/i;
export const isSingleSelect = (sql: string): boolean => SINGLE_SELECT.test(sql);

/** The statements of a call travel as one argument, which Linux limits to 128 KiB. */
export const MAX_BATCH_BYTES = 100_000;

/** Consecutive statements in groups whose `--batch` JSON stays within maxBytes; a longer statement gets its own group. */
export function batchStatements(statements: readonly string[], maxBytes = MAX_BATCH_BYTES): string[][] {
  const batches: string[][] = [];
  let bytes = 0;
  for (const sql of statements) {
    // The statement's own array, `[…]`: its brackets stand for the comma and the outer brackets.
    const size = new TextEncoder().encode(batchJson([sql])).byteLength;
    const last = batches.at(-1);
    const joins = last !== undefined && bytes + size <= maxBytes;
    if (joins) last.push(sql);
    else batches.push([sql]);
    bytes = joins ? bytes + size : size;
  }
  return batches;
}

const MAX_DETAIL = 2000;
const CF_ERROR = '{"error"';

/** The error cf writes to stderr, as one line of JSON among others. */
function cfErrorText(stderr: string): string | undefined {
  const line = stderr.split('\n').find((l) => l.startsWith(CF_ERROR));
  if (line === undefined) return undefined;
  const { error } = JSON.parse(line) as { error: { message: string; errors?: { code?: number }[] } };
  const codes = (error.errors ?? []).filter(({ code }) => code !== undefined).map(({ code }) => `[code: ${code}]`);
  return [error.message, ...codes].join(' ');
}

/**
 * Why a cf run failed: its own error message, else what it printed, else Node's reason for not running it; then how it
 * ended. Node's message for a failed command is left out: it repeats the whole command line, with every statement.
 */
function cfErrorDetail(err: ExecException): string {
  const { code, signal, killed } = err;
  const [stdout, stderr] = [String(err.stdout ?? ''), String(err.stderr ?? '')];
  const status = [typeof code === 'number' && `exit code ${code}`, signal && `signal ${signal}`, killed && 'killed'].filter(Boolean).join(', ');
  const output = cfErrorText(stderr) ?? [stderr.trim(), stdout.trim()].filter(Boolean).join('\n');
  const text = output || (status ? 'no output from cf' : err.message);
  return [text.slice(-MAX_DETAIL), status && `(${status})`].filter(Boolean).join(' ');
}

interface RawResult { success?: boolean; results?: { columns: string[]; rows: unknown[][] } }

/** The JSON cf printed; an error begins with `failed`. */
function parseJson(stdout: string, failed: string): unknown {
  try {
    return JSON.parse(stdout);
  } catch (err) {
    throw new Error(`${failed}: its output is not JSON: ${stdout.slice(0, 300)}`, { cause: err });
  }
}

/** The JSON answer of one cf command; an error begins with `failed`. */
async function runCf(runner: Runner, args: string[], failed: string): Promise<unknown> {
  const { stdout } = await runner('npx', args).catch((err: ExecException) => {
    throw new Error(`${failed}: ${cfErrorDetail(err)}`, { cause: err });
  });
  return parseJson(stdout, failed);
}

/** `cf d1 raw` takes only an id: the site's own is in cloudflare.config.ts, another one's is looked up in the account. */
async function findId(db: Db, runner: Runner): Promise<string> {
  if (db === 'binyanim') return found(config.worker.env.DB.id, 'the database id in cloudflare.config.ts');
  const databases = await runCf(runner, ['cf', 'd1', 'list', '--name', db], `cf d1 list ${db} failed`);
  // --name is a search: a longer name can match too.
  const id = (databases as { name: string; uuid: string }[]).find(({ name }) => name === db)?.uuid;
  if (id === undefined) throw new Error(`there is no database ${db} in this Cloudflare account`);
  return id;
}

/** One database through `npx cf d1`; cf reads its own credentials, this code never touches them. */
export function cfExec(db: Db, target: Target, runner: Runner = runCommand): D1Exec {
  const readOnly = db === 'pealim';
  let id: Promise<string> | undefined;

  /** One result per statement; throws when they are not all successes. */
  const run = async (mode: Mode): Promise<RawResult[]> => {
    const failed = `cf d1 raw ${db} (${target}) failed`;
    const results = await runCf(runner, cfArgs(target, await (id ??= findId(db, runner)), mode), failed);
    if (!Array.isArray(results) || results.length === 0 || results.some((r: RawResult) => !r.success)) {
      throw new Error(`${failed}: ${JSON.stringify(results).slice(0, 300)}`);
    }
    return results as RawResult[];
  };

  return {
    async query<T>(sql: string): Promise<T[]> {
      if (readOnly && !isSingleSelect(sql)) throw new Error(`${db} is read only: one SELECT statement is allowed, got "${sql.slice(0, 40)}"`);
      const { columns, rows } = (await run({ sql })).at(-1)?.results ?? { columns: [], rows: [] };
      // `cf d1 query` gives objects, but cf has no local version of it.
      return rows.map((row) => Object.fromEntries(columns.map((c, i) => [c, row[i]])) as T);
    },
    async batch(statements: readonly string[]): Promise<void> {
      if (readOnly) throw new Error(`${db} is read only: it cannot run a batch`);
      await run({ batch: statements });
    },
  };
}
