import type Database from 'better-sqlite3';

/** Minimal D1 adapter over better-sqlite3 for tests: prepare/bind/first/all/run, batch, exec. */
export function d1(db: Database.Database): D1Database {
  const prepare = (sql: string) => {
    const stmt = db.prepare(sql);
    const mk = (args: unknown[]) => ({
      __run: () => {
        if (stmt.reader) return { results: stmt.all(...args), success: true, meta: {} };
        const info = stmt.run(...args);
        return { results: [], success: true, meta: { changes: info.changes, last_row_id: info.lastInsertRowid } };
      },
      first: async () => stmt.get(...args) ?? null,
      run: async () => {
        const info = stmt.run(...args);
        return { results: [], success: true, meta: { changes: info.changes, last_row_id: info.lastInsertRowid } };
      },
      all: async () => ({ results: stmt.all(...args), success: true, meta: {} }),
    });
    return { bind: (...args: unknown[]) => mk(args), ...mk([]) };
  };
  return {
    prepare,
    exec: async (sql: string) => {
      db.exec(sql);
      return { count: 1, duration: 0 };
    },
    batch: async (statements: any[]) => db.transaction(() => statements.map((s) => s.__run()))(),
  } as unknown as D1Database;
}
