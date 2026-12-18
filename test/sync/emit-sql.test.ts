import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { describe, expect, it } from 'vitest';
import { buildRows, type PealimEntry } from '../../scripts/sync/build-rows';
import { ACTIVE_VERSION_SQL, emitDataSql, emitPageCacheSql, emitSwapSql, sqlString } from '../../scripts/sync/emit-sql';
import { parsePealimPage } from '../../scripts/sync/pealim-page';

const entries: PealimEntry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));
const pages = new Map(entries.map((e) => [e.slug, parsePealimPage(readFileSync(`test/fixtures/${e.slug}.html`, 'utf8'))]));
const result = buildRows(entries, pages);

const freshDb = () => {
  const db = new Database(':memory:');
  db.exec(readFileSync('migrations/0001_init.sql', 'utf8'));
  return db;
};
const count = (db: Database.Database, table: string, where = ACTIVE_VERSION_SQL) =>
  (db.prepare(`SELECT COUNT(*) c FROM ${table} WHERE ${where}`).get() as { c: number }).c;

describe('sqlString', () => {
  it('escapes quotes and maps null', () => {
    expect(sqlString("it's")).toBe("'it''s'");
    expect(sqlString(null)).toBe('NULL');
  });
});

describe('emitDataSql / emitSwapSql', () => {
  it('keeps version 1 visible until the swap of version 2', () => {
    const db = freshDb();
    for (const f of emitDataSql(result, 1, 500)) db.exec(f);
    db.exec(emitSwapSql(1));
    const v1Verbs = count(db, 'verbs');
    expect(v1Verbs).toBe(result.verbs.length);
    expect(count(db, 'forms')).toBe(result.forms.length);
    expect(count(db, 'roots')).toBe(result.roots.length);

    for (const f of emitDataSql(result, 2, 500)) db.exec(f);
    expect(count(db, 'verbs')).toBe(v1Verbs);
    expect(count(db, 'verbs', 'version = 2')).toBe(result.verbs.length);
    expect(count(db, 'forms', 'version = 1')).toBe(result.forms.length);

    db.exec(emitSwapSql(2));
    expect(count(db, 'verbs', 'version = 1')).toBe(0);
    expect(count(db, 'forms', 'version = 1')).toBe(0);
    expect(count(db, 'roots', 'version = 1')).toBe(0);
    expect(count(db, 'forms', 'version = 2')).toBe(result.forms.length);
    expect((db.prepare("SELECT value FROM meta WHERE key = 'active_version'").get() as { value: string }).value).toBe('2');
  });

  it('a swap to a version that was never loaded changes nothing', () => {
    const db = freshDb();
    for (const f of emitDataSql(result, 1, 500)) db.exec(f);
    db.exec(emitSwapSql(1));
    db.exec(emitSwapSql(5));
    expect((db.prepare("SELECT value FROM meta WHERE key = 'active_version'").get() as { value: string }).value).toBe('1');
    expect(count(db, 'verbs', 'version = 1')).toBe(result.verbs.length);
    expect(count(db, 'forms', 'version = 1')).toBe(result.forms.length);
    expect(count(db, 'roots', 'version = 1')).toBe(result.roots.length);
  });

  it('the deletes run only while the swapped-to version is active', () => {
    const db = freshDb();
    for (const f of emitDataSql(result, 1, 500)) db.exec(f);
    db.exec(emitSwapSql(1));
    for (const f of emitDataSql(result, 2, 500)) db.exec(f);
    // Only the delete statements of the swap to 2, without its switch: version 1 is still active, so nothing goes.
    const deletes = emitSwapSql(2).split('\n').filter((s) => s.startsWith('DELETE'));
    expect(deletes).toHaveLength(3);
    db.exec(deletes.join('\n'));
    expect(count(db, 'verbs', 'version = 1')).toBe(result.verbs.length);
    expect(count(db, 'verbs', 'version = 2')).toBe(result.verbs.length);
  });

  it('a swap on an empty database leaves no active version', () => {
    const db = freshDb();
    db.exec(emitSwapSql(1));
    expect(db.prepare("SELECT value FROM meta WHERE key = 'active_version'").get()).toBeUndefined();
  });

  it('is re-runnable for the same version', () => {
    const db = freshDb();
    for (const f of emitDataSql(result, 1, 50)) db.exec(f);
    for (const f of emitDataSql(result, 1, 50)) db.exec(f);
    expect(count(db, 'verbs', 'version = 1')).toBe(result.verbs.length);
  });

  it('assigns ids in order and resolves active_verb_id', () => {
    const db = freshDb();
    for (const f of emitDataSql(result, 1, 500)) db.exec(f);
    const rows = db.prepare('SELECT id, slug, voice, active_verb_id FROM verbs ORDER BY id').all() as any[];
    expect(rows.map((r) => r.id)).toEqual(result.verbs.map((_, i) => i + 1));
    const passive = rows.find((r) => r.slug === '2-ledaber' && r.voice === 'passive');
    const active = rows.find((r) => r.slug === '2-ledaber' && r.voice === 'active');
    expect(passive.active_verb_id).toBe(active.id);
    expect(active.active_verb_id).toBeNull();
  });

  it('round-trips quotes, JSON and null breakdowns', () => {
    const tricky = { ...result, verbs: result.verbs.map((v, i) => (i === 0 ? { ...v, translation: "to say 'hi'" } : v)) };
    const db = freshDb();
    for (const f of emitDataSql(tricky, 1, 500)) db.exec(f);
    expect((db.prepare('SELECT translation t FROM verbs WHERE id = 1').get() as any).t).toBe("to say 'hi'");
    const root = db.prepare('SELECT radicals, notes FROM roots WHERE key = ?').get('דבר') as any;
    expect(JSON.parse(root.radicals)).toHaveLength(3);
    expect(Array.isArray(JSON.parse(root.notes))).toBe(true);
    const nullCount = result.forms.filter((f) => f.breakdown === null).length;
    expect(count(db, 'forms', 'breakdown IS NULL')).toBe(nullCount);
  });

  it('limits statements per file and never splits a statement', () => {
    for (const max of [500, 25]) {
      const files = emitDataSql(result, 1, max);
      if (max === 25) expect(files.length).toBeGreaterThan(1);
      for (const f of files) {
        const statements = f.split(';\n').filter((s) => s.trim() !== '');
        expect(statements.length).toBeLessThanOrEqual(max);
      }
    }
  });
});

describe('emitPageCacheSql', () => {
  it('upserts a page', () => {
    const db = freshDb();
    const page = pages.get('2-ledaber')!;
    db.exec(emitPageCacheSql('2-ledaber', page, 1000));
    db.exec(emitPageCacheSql('2-ledaber', page, 2000));
    const rows = db.prepare('SELECT * FROM pealim_pages').all() as any[];
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ slug: '2-ledaber', binyan: 'piel', fetched_at: 2000 });
    expect(JSON.parse(rows[0].everyday)).toEqual(page.everyday);
  });
});
