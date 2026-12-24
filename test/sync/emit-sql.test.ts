import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { describe, expect, it } from 'vitest';
import { buildRows, type PealimEntry } from '../../scripts/sync/build-rows';
import { ACTIVE_VERSION_SQL, emitDataSql, emitPageCacheSql, emitSwapSql, emitWordPageCacheSql, emitWordPageMissingSql, sqlString } from '../../scripts/sync/emit-sql';
import { fixtureWords } from '../helpers/fixtureWords';
import { parsePealimPage } from '../../scripts/sync/pealim-page';
import { migrate } from '../helpers/migrate';

const entries: PealimEntry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));
const pages = new Map(entries.map((e) => [e.slug, parsePealimPage(readFileSync(`test/fixtures/${e.slug}.html`, 'utf8'))]));
const result = buildRows(entries, pages);

const freshDb = () => {
  const db = new Database(':memory:');
  migrate(db);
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
    // Four for the older versions, four for its own rows should a newer version have overtaken it.
    expect(deletes).toHaveLength(8);
    db.exec(deletes.join('\n'));
    expect(count(db, 'verbs', 'version = 1')).toBe(result.verbs.length);
    expect(count(db, 'verbs', 'version = 2')).toBe(result.verbs.length);
  });

  it('a swap run again keeps the rows of a newer version that is being loaded', () => {
    const db = freshDb();
    for (const f of emitDataSql(result, 1, 500)) db.exec(f);
    db.exec(emitSwapSql(1));
    for (const f of emitDataSql(result, 2, 500)) db.exec(f);
    db.exec(emitSwapSql(1));
    expect(count(db, 'verbs', 'version = 2')).toBe(result.verbs.length);
    expect(count(db, 'forms', 'version = 2')).toBe(result.forms.length);
    expect(count(db, 'roots', 'version = 2')).toBe(result.roots.length);
    expect(count(db, 'verbs', 'version = 1')).toBe(result.verbs.length);
  });

  it('a swap of a version that a newer one overtook removes its own rows', () => {
    const db = freshDb();
    const old = emitDataSql(result, 1, 50);
    expect(old.length).toBeGreaterThan(2);
    db.exec(old[0]);
    for (const f of emitDataSql(result, 2, 500)) db.exec(f);
    db.exec(emitSwapSql(2));
    // The older upload goes on after the newer swap cleared what it had loaded, then reaches its own swap.
    for (const f of old.slice(1)) db.exec(f);
    expect(count(db, 'forms', 'version = 1')).toBeGreaterThan(0);
    db.exec(emitSwapSql(1));
    for (const table of ['roots', 'verbs', 'forms', 'words']) expect(count(db, table, 'version = 1')).toBe(0);
    expect((db.prepare("SELECT value FROM meta WHERE key = 'active_version'").get() as { value: string }).value).toBe('2');
    expect(count(db, 'verbs', 'version = 2')).toBe(result.verbs.length);
    expect(count(db, 'forms', 'version = 2')).toBe(result.forms.length);
  });

  it('a swap never moves the active version back', () => {
    const db = freshDb();
    for (const f of emitDataSql(result, 1, 500)) db.exec(f);
    for (const f of emitDataSql(result, 2, 500)) db.exec(f);
    db.exec(emitSwapSql(2));
    db.exec(emitSwapSql(1));
    expect((db.prepare("SELECT value FROM meta WHERE key = 'active_version'").get() as { value: string }).value).toBe('2');
    expect(count(db, 'verbs', 'version = 2')).toBe(result.verbs.length);
    expect(count(db, 'forms', 'version = 2')).toBe(result.forms.length);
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

  it('every file can run twice in a row: a file whose answer was lost is run again', () => {
    const db = freshDb();
    const words = fixtureWords(result);
    const files = emitDataSql(result, 1, 50, words);
    expect(files.length).toBeGreaterThan(2);
    for (const f of files) { db.exec(f); db.exec(f); }
    expect(count(db, 'roots', 'version = 1')).toBe(result.roots.length);
    expect(count(db, 'verbs', 'version = 1')).toBe(result.verbs.length);
    expect(count(db, 'forms', 'version = 1')).toBe(result.forms.length);
    expect(count(db, 'words', 'version = 1')).toBe(words.length);
  });

  it('refuses rows that share a key, which a rerun-safe insert would otherwise merge in silence', () => {
    const words = fixtureWords(result);
    expect(words.length).toBeGreaterThan(0);
    expect(() => emitDataSql(result, 1, 500, [...words, words[0]])).toThrow(`duplicate words key ${words[0].slug}`);
    expect(() => emitDataSql({ ...result, roots: [...result.roots, result.roots[0]] }, 1, 500)).toThrow(`duplicate roots key ${result.roots[0].key}`);
    expect(() => emitDataSql({ ...result, verbs: [...result.verbs, result.verbs[0]] }, 1, 500)).toThrow(`duplicate verbs key ${result.verbs[0].ref}`);
    const f = result.forms[0];
    expect(() => emitDataSql({ ...result, forms: [...result.forms, f] }, 1, 500)).toThrow(`duplicate forms key ${f.verbRef} ${f.slot}`);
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

describe('plurals', () => {
  it('stores each word with its plural', () => {
    const db = freshDb();
    for (const f of emitDataSql(result, 1, 500, fixtureWords(result))) db.exec(f);
    const words = fixtureWords(result);
    const stored = db.prepare('SELECT slug, plural FROM words ORDER BY slug').all();
    expect(stored).toEqual(words.map((w) => ({ slug: w.slug, plural: w.plural })).sort((x, y) => (x.slug < y.slug ? -1 : 1)));
    expect(stored).toContainEqual({ slug: '6000-dibur', plural: 'דִּבּוּרִים' });
  });
  it('stores a word without a plural as NULL', () => {
    const db = freshDb();
    const [word] = fixtureWords(result);
    for (const f of emitDataSql(result, 1, 500, [{ ...word, plural: null }])) db.exec(f);
    expect(db.prepare('SELECT plural FROM words').all()).toEqual([{ plural: null }]);
  });
  it('caches a word page with its plural, marked as read', () => {
    const db = freshDb();
    db.exec(emitWordPageCacheSql('a', { pos: 'noun', gender: 'masculine', pattern: 'kitlon', patternKey: 'qitlon', plural: "חַלּוֹנוֹת" }, 1000));
    db.exec(emitWordPageCacheSql('b', { pos: 'noun', gender: 'feminine', pattern: null, patternKey: null, plural: null }, 1000));
    expect(db.prepare('SELECT slug, plural, plural_read FROM pealim_word_pages ORDER BY slug').all()).toEqual([
      { slug: 'a', plural: 'חַלּוֹנוֹת', plural_read: 1 },
      { slug: 'b', plural: null, plural_read: 1 },
    ]);
  });
  it('marks a missing page as read too', () => {
    const db = freshDb();
    db.exec(emitWordPageMissingSql('gone', 410, 1000));
    expect(db.prepare('SELECT plural, plural_read FROM pealim_word_pages').get()).toEqual({ plural: null, plural_read: 1 });
  });
  it('a page cached before plurals were read is not marked as read', () => {
    const db = freshDb();
    db.prepare("INSERT INTO pealim_word_pages (slug, pos, gender, pattern, pattern_key, fetched_at) VALUES ('old', 'noun', 'masculine', 'kittul', 'qittul', 1)").run();
    expect(db.prepare('SELECT plural, plural_read FROM pealim_word_pages').get()).toEqual({ plural: null, plural_read: 0 });
  });
});
