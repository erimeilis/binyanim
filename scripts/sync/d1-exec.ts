import { execFile as execFileCb } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFileCb);

export interface D1Exec {
  query<T>(db: string, sql: string): Promise<T[]>;
  execFile(db: string, file: string): Promise<void>;
}

export type Runner = (cmd: string, args: string[]) => Promise<{ stdout: string }>;

export interface WranglerOptions {
  /** Refuse every statement that is not one single SELECT, and every file. Used for the `pealim` database. */
  readOnly?: boolean;
  /** Wrangler config file passed as `--config` (resolves the database name without the project's own config). */
  config?: string;
  /** Process runner; defaults to the real execFile. Tests pass a recording fake. */
  run?: Runner;
}

export const PEALIM_CONFIG = 'scripts/sync/pealim.wrangler.jsonc';

/** The argv after `npx` for one wrangler d1 execute call. */
export function wranglerArgs(target: 'local' | 'remote', db: string, mode: { command: string } | { file: string }, config?: string): string[] {
  return [
    'wrangler', 'd1', 'execute', db,
    target === 'remote' ? '--remote' : '--local',
    ...(config ? ['--config', config] : []),
    ...('command' in mode ? ['--json', '--command', mode.command] : ['-y', '--file', mode.file]),
  ];
}

/**
 * True only for exactly one SELECT statement: after trimming and dropping at most one trailing `;`, it starts with
 * SELECT and holds no `;`, no `--` and no `/*` (wrangler runs every `;`-separated statement of a --command).
 */
export function isSingleSelect(sql: string): boolean {
  let s = sql.trim();
  if (s.endsWith(';')) s = s.slice(0, -1).trimEnd();
  return /^SELECT\b/i.test(s) && !s.includes(';') && !s.includes('--') && !s.includes('/*');
}

const MAX_DETAIL = 2000;

/** The child's exit status from a rejected exec: `exit code N`, `signal SIG…`, `killed`; empty when none is known. */
function exitStatus(err: unknown): string {
  const e = err as { code?: unknown; signal?: unknown; killed?: unknown } | null | undefined;
  const parts: string[] = [];
  if (typeof e?.code === 'number') parts.push(`exit code ${e.code}`);
  if (typeof e?.signal === 'string' && e.signal.length > 0) parts.push(`signal ${e.signal}`);
  if (e?.killed === true) parts.push('killed');
  return parts.join(', ');
}

/**
 * Wrangler's own error text from a failed run: JSON error.text + notes from stdout, else the tail of stderr then stdout,
 * or "no output from wrangler" when both are empty. `base` is the thrown message; stderr it already contains is not repeated.
 * Always ends with the child's exit status when known.
 */
export function wranglerErrorDetail(err: unknown, base = ''): string {
  const e = err as { stdout?: unknown; stderr?: unknown };
  const out = typeof e?.stdout === 'string' ? e.stdout : String(e?.stdout ?? '');
  const errText = typeof e?.stderr === 'string' ? e.stderr : String(e?.stderr ?? '');
  const status = exitStatus(err);
  const withStatus = (text: string): string => [text, status && `(${status})`].filter(Boolean).join(' ');
  try {
    const j = JSON.parse(out) as { error?: { text?: unknown; notes?: { text?: unknown }[] } };
    const parts = [j.error?.text, ...(Array.isArray(j.error?.notes) ? j.error.notes.map((n) => n?.text) : [])]
      .filter((t): t is string => typeof t === 'string' && t.length > 0);
    if (parts.length > 0) return withStatus(parts.join(' | ').slice(-MAX_DETAIL));
  } catch { /* not JSON: fall through */ }
  if (!errText.trim() && !out.trim()) return withStatus('no output from wrangler');
  const stderrTail = errText.trim() && !base.includes(errText.trim()) ? errText.trim() : '';
  return withStatus([stderrTail, out.trim()].filter(Boolean).join('\n').slice(-MAX_DETAIL));
}

/** Runs `npx wrangler d1 execute`; wrangler reads its own credentials, this code never touches them. */
export function wranglerExec(target: 'local' | 'remote', options: WranglerOptions = {}): D1Exec {
  const rawRunner: Runner = options.run ?? ((cmd, args) => execFileAsync(cmd, args, { maxBuffer: 256 * 1024 * 1024 }));
  const runner: Runner = async (cmd, args) => {
    try {
      return await rawRunner(cmd, args);
    } catch (err) {
      const base = err instanceof Error ? err.message : String(err);
      const detail = wranglerErrorDetail(err, base);
      throw new Error(detail ? `${base}\n${detail}` : base, { cause: err });
    }
  };
  return {
    async query<T>(db: string, sql: string): Promise<T[]> {
      if (options.readOnly && !isSingleSelect(sql)) throw new Error(`read-only connection: only one SELECT statement is allowed, got "${sql.slice(0, 40)}"`);
      const { stdout } = await runner('npx', wranglerArgs(target, db, { command: sql }, options.config));
      const parsed = JSON.parse(stdout) as { results?: T[]; success?: boolean }[];
      const last = parsed[parsed.length - 1];
      if (!last || last.success === false) throw new Error(`wrangler d1 execute ${db} failed: ${stdout.slice(0, 300)}`);
      return last.results ?? [];
    },
    async execFile(db: string, file: string): Promise<void> {
      if (options.readOnly) throw new Error(`read-only connection: ${db} cannot execute files`);
      await runner('npx', wranglerArgs(target, db, { file }, options.config));
    },
  };
}
