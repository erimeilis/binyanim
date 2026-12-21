import { readdirSync, readFileSync } from 'node:fs';
import type Database from 'better-sqlite3';

/** Apply every migration in migrations/, in order, so test databases match the real schema. */
export function migrate(db: Database.Database): void {
  for (const f of readdirSync('migrations').filter((n) => n.endsWith('.sql')).sort()) {
    db.exec(readFileSync(`migrations/${f}`, 'utf8'));
  }
}
