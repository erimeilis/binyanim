import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { buildRows, type PealimEntry } from '../../scripts/sync/build-rows';
import { emitDataSql, emitSwapSql } from '../../scripts/sync/emit-sql';
import { parsePealimPage } from '../../scripts/sync/pealim-page';
import type { RootView } from '../../src/shared/types';
import { getRoot } from '../../src/worker/queries';
import { d1 } from './d1';

/** The nine fixture verbs synced into an in-memory D1, read back through the Worker's getRoot. */
export async function fixtureRoot(key: string): Promise<RootView> {
  const entries: PealimEntry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));
  const pages = new Map(entries.map((e) => [e.slug, parsePealimPage(readFileSync(`test/fixtures/${e.slug}.html`, 'utf8'))]));
  const db = new Database(':memory:');
  db.exec(readFileSync('migrations/0001_init.sql', 'utf8'));
  for (const f of emitDataSql(buildRows(entries, pages), 1, 500)) db.exec(f);
  db.exec(emitSwapSql(1));
  const root = await getRoot(d1(db), key);
  if (!root) throw new Error(`fixture root ${key} not found`);
  return root;
}
