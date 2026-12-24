import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { describe, expect, it } from 'vitest';
import { isSingleSelect, PEALIM_CONFIG, wranglerArgs, wranglerExec, type D1Exec } from '../../scripts/sync/d1-exec';
import { buildRows } from '../../scripts/sync/build-rows';
import { parsePealimPage } from '../../scripts/sync/pealim-page';
import { parseArgs, runSync, wantsHelp, type SyncDeps, type SyncOptions } from '../../scripts/sync/sync';
import { getRoot } from '../../src/worker/queries';
import { d1 } from '../helpers/d1';
import { migrate } from '../helpers/migrate';

const entries: any[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));
const fixture = (slug: string) => readFileSync(`test/fixtures/${slug}.html`, 'utf8');
const words: any[] = JSON.parse(readFileSync('test/fixtures/word-entries.json', 'utf8'));
/** The fixture page of a fetched url: a verb page, or a word page (word-<slug>.html). */
const pageOf = (url: string): string => {
  const verb = entries.find((x) => url.includes(x.slug));
  if (verb) return fixture(verb.slug);
  return fixture(`word-${words.find((w) => url.includes(w.slug))!.slug}`);
};
const httpError = (status: number) => Object.assign(new Error(`status ${status}`), { status });

/**
 * Which data-file runs fail, counted over every run of the setup: `at` fails that one run, `from` that run and every
 * later one; with `applied` the file is written first and only its answer is lost.
 */
interface FailFile { at: number | null; from?: number; applied?: boolean }
interface Setup { db: Database.Database; deps: SyncDeps; fetched: string[]; pealimSql: string[]; sleeps: number[]; files: string[]; failFile: FailFile }

function setup(opts: { fetchPage?: (url: string, n: number) => Promise<string>; entries?: any[]; words?: any[] } = {}): Setup {
  const rows = opts.entries ?? entries;
  const wordRows = opts.words ?? words;
  const db = new Database(':memory:');
  migrate(db);
  const pealimSql: string[] = [];
  const pealim: D1Exec = {
    async query<T>(_db: string, sql: string) {
      pealimSql.push(sql);
      const m = sql.match(/LIMIT (\d+) OFFSET (\d+)/);
      const [limit, offset] = [Number(m![1]), Number(m![2])];
      if (sql.includes('is_verb = 0')) {
        return wordRows.slice(offset, offset + limit).map((w) => ({
          slug: w.slug, root: w.root, lemma: w.lemma, translation: w.translation, source_url: w.sourceUrl, kind: w.kind,
        })) as T[];
      }
      return rows.slice(offset, offset + limit).map((e) => ({
        slug: e.slug, root: e.root, translation: e.translation, source_url: e.sourceUrl, data: JSON.stringify(e.data),
      })) as T[];
    },
    async execFile() { throw new Error('pealim must never be written'); },
  };
  const files: string[] = [];
  const failFile: FailFile = { at: null };
  const binyanim: D1Exec = {
    async query<T>(_db: string, sql: string) {
      const stmt = db.prepare(sql);
      return (stmt.reader ? stmt.all() : (stmt.run(), [])) as T[];
    },
    async execFile(_db: string, file: string) {
      files.push(file);
      const fails = (failFile.at !== null && files.length === failFile.at) || (failFile.from !== undefined && files.length >= failFile.from);
      if (fails && !failFile.applied) throw new Error('wrangler failed');
      db.exec(readFileSync(file, 'utf8'));
      if (fails) throw new Error('wrangler failed');
    },
  };
  const fetched: string[] = [];
  const sleeps: number[] = [];
  const deps: SyncDeps = {
    pealim, binyanim,
    async fetchPage(url) {
      fetched.push(url);
      return opts.fetchPage ? opts.fetchPage(url, fetched.length) : pageOf(url);
    },
    async sleep(ms) { sleeps.push(ms); },
    now: () => 1_700_000_000_000,
    log() {},
  };
  return { db, deps, fetched, pealimSql, sleeps, files, failFile };
}
const opts: SyncOptions = { delayMs: 0, limit: null, dryRun: false };
const active = (db: Database.Database) => (db.prepare("SELECT value FROM meta WHERE key='active_version'").get() as any)?.value;
const count = (db: Database.Database, sql: string) => (db.prepare(sql).get() as { c: number }).c;

describe('runSync', () => {
  it('runs end to end and prints a report', async () => {
    const { db, deps, fetched } = setup();
    const { report, version } = await runSync(deps, opts);
    expect(version).toBe(1);
    // Every verb page, then the one fixture word whose root is on the site (דבר).
    expect(fetched).toHaveLength(entries.length + 1);
    expect(fetched.at(-1)).toContain('6000-dibur');
    const root = await getRoot(d1(db), 'דבר');
    expect(root!.verbs.length).toBeGreaterThan(0);
    expect(report).toContain('piel');
    expect(report).toMatch(/piel: verbs \d+, forms \d+, explained \d+ \(\d+%\)/);
    expect(report).toMatch(/note "[^"]{61,}": roots \d+, licenses (dropped\/vowel-letter|assimilated|nothing)/);
    expect(report).toContain('notes that license nothing:');
    expect(report).toContain(`pages fetched ${entries.length}, cached 0`);
    expect(report).toContain('version 1 active');
  });

  it('prints breakdown coverage per root-note sentence (explained/forms of the verbs whose own page carries it)', async () => {
    const { deps } = setup();
    const { report } = await runSync(deps, opts);
    const result = buildRows(entries, new Map(entries.map((e) => [e.slug, parsePealimPage(fixture(e.slug))])));
    expect(result.noteCoverage.size).toBeGreaterThan(0);
    for (const [text, c] of result.noteCoverage) {
      expect(c.forms).toBeGreaterThan(0);
      expect(report).toMatch(new RegExp(`note "${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}": roots \\d+, licenses [^,]+, explained ${c.explained}/${c.forms}\\n`));
    }
    const middle = 'The middle radical of this word disappears or turns into a vowel in inflected forms.';
    expect(result.noteCoverage.get(middle)!.forms).toBeGreaterThan(0);
  });

  it('prints what the geminate and polel model notes license, not "nothing"', async () => {
    // 1876-lakum's page with Pealim's three model sentences after its own note (each as its own paragraph).
    const middle = '<p>The middle radical of this word disappears or turns into a vowel in inflected forms.</p>';
    const models = [
      'The middle and final radicals of this word are identical. This word is conjugated according to the geminate root model.',
      'The middle and final radicals of this word are identical. This word is conjugated according to the polel model.',
      'The middle radical of this word is weak. This word is conjugated according to the polel model.',
    ];
    const { deps } = setup({
      fetchPage: async (url) => {
        const html = pageOf(url);
        return url.includes('1876-lakum') ? html.replace(middle, middle + models.map((t) => `<p>${t}</p>`).join('')) : html;
      },
    });
    const { report } = await runSync(deps, opts);
    expect(report).toContain(`note "${models[0]}": roots 1, licenses geminate`);
    expect(report).toContain(`note "${models[1]}": roots 1, licenses geminate/polel`);
    expect(report).toContain(`note "${models[2]}": roots 1, licenses polel`);
    expect(report).toContain('note "The middle radical of this word disappears or turns into a vowel in inflected forms.": roots 1, licenses dropped/vowel-letter');
  });

  it('a second run fetches nothing and moves to version 2', async () => {
    const { db, deps, fetched } = setup();
    await runSync(deps, opts);
    fetched.length = 0;
    const { version, report } = await runSync(deps, opts);
    expect(fetched).toHaveLength(0);
    expect(version).toBe(2);
    expect(active(db)).toBe('2');
    expect(report).toContain(`pages fetched 0, cached ${entries.length}`);
  });

  it('a fetch failure keeps the active version and the pages fetched so far', async () => {
    const { db, deps } = setup({ fetchPage: async (url, n) => { if (n === 5) throw new Error('network down'); return pageOf(url); } });
    await expect(runSync(deps, opts)).rejects.toThrow('network down');
    expect(active(db)).toBeUndefined();
    expect(count(db, 'SELECT COUNT(*) c FROM pealim_pages')).toBe(4);
  });

  it('a data file that keeps failing in run 2 leaves version 1 active and intact, and never runs the swap', async () => {
    const s = setup();
    await runSync(s.deps, { ...opts, maxStatementsPerFile: 100 });
    const v1Forms = count(s.db, 'SELECT COUNT(*) c FROM forms WHERE version = 1');
    const v1Verbs = count(s.db, 'SELECT COUNT(*) c FROM verbs WHERE version = 1');
    const before = s.files.length;
    expect(before).toBeGreaterThan(2);
    s.failFile.from = before + 2;
    await expect(runSync(s.deps, { ...opts, maxStatementsPerFile: 100 })).rejects.toThrow('wrangler failed');
    expect(active(s.db)).toBe('1');
    expect(count(s.db, 'SELECT COUNT(*) c FROM forms WHERE version = 1')).toBe(v1Forms);
    expect(count(s.db, 'SELECT COUNT(*) c FROM verbs WHERE version = 1')).toBe(v1Verbs);
    // The first file once, then the second one six times: the same file every time, never a later one.
    expect(s.files.length).toBe(before + 7);
    expect(new Set(s.files.slice(before + 1)).size).toBe(1);
    expect(readFileSync(s.files[before + 1], 'utf8')).not.toContain('active_version');
    expect(s.sleeps.filter((ms) => ms > 0)).toEqual([5000, 10000, 20000, 40000, 80000]);
  });

  it('a data file that fails once is run again, and the sync goes on from it', async () => {
    const s = setup();
    const log: string[] = [];
    s.deps.log = (line) => { log.push(line); };
    s.failFile.at = 2;
    const { version } = await runSync(s.deps, { ...opts, maxStatementsPerFile: 100 });
    expect(version).toBe(1);
    expect(active(s.db)).toBe('1');
    // Every file once, the second one twice.
    expect(s.files.length).toBe(new Set(s.files).size + 1);
    expect(s.files[2]).toBe(s.files[1]);
    // The pauses between page fetches are 0 here; what is left is the wait before the second run of the file.
    expect(s.sleeps.filter((ms) => ms > 0)).toEqual([5000]);
    expect(log.some((l) => /0001\.sql.*attempt 1.*wrangler failed/.test(l))).toBe(true);

    const whole = setup();
    await runSync(whole.deps, { ...opts, maxStatementsPerFile: 100 });
    for (const table of ['roots', 'verbs', 'forms', 'words']) {
      expect(count(s.db, `SELECT COUNT(*) c FROM ${table}`)).toBe(count(whole.db, `SELECT COUNT(*) c FROM ${table}`));
    }
  });

  it('a data file that was written while its answer was lost is run again without harm', async () => {
    for (const at of [1, 3]) {
      const s = setup();
      s.failFile.at = at;
      s.failFile.applied = true;
      const { version } = await runSync(s.deps, { ...opts, maxStatementsPerFile: 100 });
      expect(version).toBe(1);
      expect(active(s.db)).toBe('1');
      const whole = setup();
      await runSync(whole.deps, { ...opts, maxStatementsPerFile: 100 });
      for (const table of ['roots', 'verbs', 'forms', 'words']) {
        expect(count(s.db, `SELECT COUNT(*) c FROM ${table}`)).toBe(count(whole.db, `SELECT COUNT(*) c FROM ${table}`));
      }
    }
  });

  it('every run takes a version of its own, also after a run that never published', async () => {
    const s = setup();
    s.failFile.from = 2;
    await expect(runSync(s.deps, { ...opts, maxStatementsPerFile: 100 })).rejects.toThrow('wrangler failed');
    expect(active(s.db)).toBeUndefined();
    expect(count(s.db, 'SELECT COUNT(*) c FROM roots WHERE version = 1')).toBeGreaterThan(0);
    s.failFile.from = undefined;
    // The failed run's rows of version 1 are never written again: the next run loads version 2 and clears them.
    const { version } = await runSync(s.deps, { ...opts, maxStatementsPerFile: 100 });
    expect(version).toBe(2);
    expect(active(s.db)).toBe('2');
    expect(count(s.db, 'SELECT COUNT(*) c FROM roots WHERE version = 1')).toBe(0);
    expect((await runSync(s.deps, opts)).version).toBe(3);
  });

  it('fails when another sync published a newer version before its swap, and leaves that version as it is', async () => {
    const s = setup();
    await runSync(s.deps, opts);
    const run = s.deps.binyanim.execFile.bind(s.deps.binyanim);
    s.deps.binyanim.execFile = async (dbName, file) => {
      if (readFileSync(file, 'utf8').includes('active_version')) {
        s.db.exec("UPDATE roots SET version = 9 WHERE version = 1; UPDATE verbs SET version = 9 WHERE version = 1; UPDATE meta SET value = '9' WHERE key = 'active_version'");
      }
      await run(dbName, file);
    };
    const verbs = count(s.db, 'SELECT COUNT(*) c FROM verbs WHERE version = 1');
    await expect(runSync(s.deps, opts)).rejects.toThrow('version 2 is not the active one: version 9 is');
    expect(active(s.db)).toBe('9');
    expect(count(s.db, 'SELECT COUNT(*) c FROM verbs WHERE version = 9')).toBe(verbs);
    for (const table of ['roots', 'verbs', 'forms', 'words']) expect(count(s.db, `SELECT COUNT(*) c FROM ${table} WHERE version = 2`)).toBe(0);
  });

  it('the swap file is run again too when it fails once', async () => {
    const s = setup();
    await runSync(s.deps, opts);
    const perRun = s.files.length;
    s.failFile.at = perRun * 2;
    const { version } = await runSync(s.deps, opts);
    expect(version).toBe(2);
    expect(active(s.db)).toBe('2');
    expect(count(s.db, 'SELECT COUNT(*) c FROM verbs WHERE version = 1')).toBe(0);
  });

  it('fetches the word pages of the site\'s roots once, stores the words and caches the pages', async () => {
    const { db, deps, fetched } = setup();
    const { report } = await runSync(deps, opts);
    const wordUrls = fetched.filter((u) => words.some((w) => u.includes(w.slug)));
    expect(wordUrls).toEqual(['https://www.pealim.com/dict/6000-dibur/']);
    const rows = db.prepare('SELECT slug, pos, gender, pattern, pattern_key FROM words WHERE version = 1').all();
    expect(rows).toEqual([{ slug: '6000-dibur', pos: 'noun', gender: 'masculine', pattern: 'kittul', pattern_key: 'qittul' }]);
    expect(count(db, 'SELECT COUNT(*) AS c FROM pealim_word_pages')).toBe(1);
    expect(report).toContain('words 1 (1 with a part of speech); word pages fetched 1, cached 0');
    const second = await runSync({ ...deps, fetchPage: async (u) => { throw new Error(`refetched ${u}`); } }, opts);
    expect(second.report).toContain('word pages fetched 0, cached 1');
  });

  it('keeps a word whose page is 404, without its page details or link', async () => {
    const { db, deps } = setup({ fetchPage: async (url) => { if (url.includes('6000-dibur')) throw httpError(404); return pageOf(url); } });
    await runSync(deps, opts);
    expect(db.prepare("SELECT slug, pos, pattern, page_missing FROM words WHERE version = 1").all()).toEqual([{ slug: '6000-dibur', pos: null, pattern: null, page_missing: 1 }]);
  });

  it('caches a 410 word page for good, keeps the word without its link and never asks for it again', async () => {
    const { db, deps, fetched } = setup({ fetchPage: async (url) => { if (url.includes('6000-dibur')) throw httpError(410); return pageOf(url); } });
    await runSync(deps, opts);
    expect(db.prepare("SELECT missing_status, pos FROM pealim_word_pages WHERE slug = '6000-dibur'").get()).toEqual({ missing_status: 410, pos: null });
    expect(count(db, "SELECT COUNT(*) c FROM words WHERE slug = '6000-dibur' AND page_missing = 1")).toBe(1);
    expect((await getRoot(d1(db), 'דבר'))!.words[0].sourceUrl).toBeNull();
    const before = fetched.length;
    await runSync(deps, opts);
    expect(fetched.slice(before)).toEqual([]);
  });

  it('skips a cached 404 word page for 30 days, then asks for it again', async () => {
    const { deps, fetched } = setup({ fetchPage: async (url) => { if (url.includes('6000-dibur')) throw httpError(404); return pageOf(url); } });
    await runSync(deps, opts);
    const dibur = () => fetched.filter((u) => u.includes('6000-dibur')).length;
    expect(dibur()).toBe(1);
    await runSync({ ...deps, now: () => 1_700_000_000_000 + 29 * 86_400_000 }, opts);
    expect(dibur()).toBe(1);
    await runSync({ ...deps, now: () => 1_700_000_000_000 + 31 * 86_400_000 }, opts);
    expect(dibur()).toBe(2);
  });

  it('fetches again a word page that was read as nothing', async () => {
    const { db, deps, fetched } = setup();
    db.prepare("INSERT INTO pealim_word_pages (slug, pos, gender, pattern, pattern_key, fetched_at) VALUES ('6000-dibur', NULL, NULL, NULL, NULL, 1)").run();
    await runSync(deps, opts);
    expect(fetched).toContain('https://www.pealim.com/dict/6000-dibur/');
    expect(db.prepare("SELECT pos FROM pealim_word_pages WHERE slug = '6000-dibur'").get()).toEqual({ pos: 'noun' });
  });

  it('fetches once more a noun page cached before plurals were read, and stores the plural', async () => {
    const { db, deps, fetched } = setup();
    db.prepare("INSERT INTO pealim_word_pages (slug, pos, gender, pattern, pattern_key, fetched_at) VALUES ('6000-dibur', 'noun', 'masculine', 'kittul', 'qittul', 1)").run();
    await runSync(deps, opts);
    expect(fetched).toContain('https://www.pealim.com/dict/6000-dibur/');
    expect(db.prepare("SELECT plural, plural_read FROM pealim_word_pages WHERE slug = '6000-dibur'").get()).toEqual({ plural: 'דִּבּוּרִים', plural_read: 1 });
    expect(db.prepare("SELECT plural FROM words WHERE slug = '6000-dibur' AND version = 1").get()).toEqual({ plural: 'דִּבּוּרִים' });
    const before = fetched.length;
    await runSync(deps, opts);
    expect(fetched.slice(before)).toEqual([]);
    expect(db.prepare("SELECT plural FROM words WHERE slug = '6000-dibur' AND version = 2").get()).toEqual({ plural: 'דִּבּוּרִים' });
  });

  it('keeps what it knew of a noun whose page cannot be read at the plural refresh, and asks again next time', async () => {
    const { db, deps, fetched } = setup({ fetchPage: async (url) => (url.includes('6000-dibur') ? '<html><body>maintenance</body></html>' : pageOf(url)) });
    db.prepare("INSERT INTO pealim_word_pages (slug, pos, gender, pattern, pattern_key, fetched_at) VALUES ('6000-dibur', 'noun', 'masculine', 'kittul', 'qittul', 1)").run();
    await runSync(deps, opts);
    expect(db.prepare("SELECT pos, gender, pattern, pattern_key, plural FROM words WHERE slug = '6000-dibur' AND version = 1").get())
      .toEqual({ pos: 'noun', gender: 'masculine', pattern: 'kittul', pattern_key: 'qittul', plural: null });
    expect(db.prepare("SELECT pos, pattern_key, plural_read, fetched_at FROM pealim_word_pages WHERE slug = '6000-dibur'").get())
      .toEqual({ pos: 'noun', pattern_key: 'qittul', plural_read: 0, fetched_at: 1 });
    const before = fetched.length;
    await runSync({ ...deps, fetchPage: async (url) => { fetched.push(url); return pageOf(url); } }, opts);
    expect(fetched.slice(before)).toEqual(['https://www.pealim.com/dict/6000-dibur/']);
    expect(db.prepare("SELECT plural FROM words WHERE slug = '6000-dibur' AND version = 2").get()).toEqual({ plural: 'דִּבּוּרִים' });
  });

  it('keeps what it knew of a noun whose page answers 404 at the plural refresh, with its link, and asks again next time', async () => {
    const { db, deps, fetched } = setup({ fetchPage: async (url) => { if (url.includes('6000-dibur')) throw httpError(404); return pageOf(url); } });
    db.prepare("INSERT INTO pealim_word_pages (slug, pos, gender, pattern, pattern_key, fetched_at) VALUES ('6000-dibur', 'noun', 'masculine', 'kittul', 'qittul', 1)").run();
    await runSync(deps, opts);
    expect(db.prepare("SELECT pos, gender, pattern_key, plural, page_missing FROM words WHERE slug = '6000-dibur' AND version = 1").get())
      .toEqual({ pos: 'noun', gender: 'masculine', pattern_key: 'qittul', plural: null, page_missing: 0 });
    expect(db.prepare("SELECT pos, plural_read, missing_status, fetched_at FROM pealim_word_pages WHERE slug = '6000-dibur'").get())
      .toEqual({ pos: 'noun', plural_read: 0, missing_status: null, fetched_at: 1 });
    const before = fetched.length;
    await runSync({ ...deps, fetchPage: async (url) => { fetched.push(url); return pageOf(url); } }, opts);
    expect(fetched.slice(before)).toEqual(['https://www.pealim.com/dict/6000-dibur/']);
    expect(db.prepare("SELECT plural FROM words WHERE slug = '6000-dibur' AND version = 2").get()).toEqual({ plural: 'דִּבּוּרִים' });
  });

  it('drops the page details of a noun whose page is gone for good (410) at the plural refresh', async () => {
    const { db, deps } = setup({ fetchPage: async (url) => { if (url.includes('6000-dibur')) throw httpError(410); return pageOf(url); } });
    db.prepare("INSERT INTO pealim_word_pages (slug, pos, gender, pattern, pattern_key, fetched_at) VALUES ('6000-dibur', 'noun', 'masculine', 'kittul', 'qittul', 1)").run();
    await runSync(deps, opts);
    expect(db.prepare("SELECT pos, page_missing FROM words WHERE slug = '6000-dibur' AND version = 1").get()).toEqual({ pos: null, page_missing: 1 });
    expect(db.prepare("SELECT missing_status FROM pealim_word_pages WHERE slug = '6000-dibur'").get()).toEqual({ missing_status: 410 });
  });

  it('does not fetch again a noun page read with no plural, nor a page of another part of speech', async () => {
    const { db, deps, fetched } = setup();
    db.prepare("INSERT INTO pealim_word_pages (slug, pos, gender, pattern, pattern_key, fetched_at, plural, plural_read) VALUES ('6000-dibur', 'noun', 'masculine', 'kittul', 'qittul', 1, NULL, 1)").run();
    await runSync(deps, opts);
    expect(fetched.filter((u) => u.includes('6000-dibur'))).toEqual([]);
    expect(db.prepare("SELECT plural FROM words WHERE slug = '6000-dibur'").get()).toEqual({ plural: null });

    const other = setup();
    other.db.prepare("INSERT INTO pealim_word_pages (slug, pos, gender, pattern, pattern_key, fetched_at) VALUES ('6000-dibur', 'adjective', NULL, NULL, NULL, 1)").run();
    await runSync(other.deps, opts);
    expect(other.fetched.filter((u) => u.includes('6000-dibur'))).toEqual([]);
  });

  it('retries a page cache write that fails once, and keeps going', async () => {
    const { db, deps, sleeps } = setup({ words: [] });
    const real = deps.binyanim.query.bind(deps.binyanim);
    let failed = false;
    deps.binyanim.query = (async (name: string, sql: string) => {
      if (!failed && sql.startsWith('INSERT OR REPLACE INTO pealim_pages')) { failed = true; throw new Error('fetch failed'); }
      return real(name, sql);
    }) as typeof deps.binyanim.query;
    const { version } = await runSync(deps, { ...opts, limit: 1 });
    expect(version).toBe(1);
    expect(sleeps).toEqual([5000]);
    expect(count(db, 'SELECT COUNT(*) c FROM pealim_pages')).toBe(1);
  });

  it('retries 429 with backoff, then succeeds', async () => {
    const { deps, fetched, sleeps } = setup({
      fetchPage: async (url, n) => { if (n <= 2) throw httpError(429); return pageOf(url); },
      words: [],
    });
    await runSync(deps, { ...opts, limit: 1 });
    expect(fetched).toHaveLength(3);
    expect(sleeps).toEqual([5000, 10000]);
  });

  it('gives up after 6 attempts on 503', async () => {
    const { deps, fetched, sleeps } = setup({ fetchPage: async () => { throw httpError(503); } });
    await expect(runSync(deps, { ...opts, limit: 1 })).rejects.toThrow('status 503');
    expect(fetched).toHaveLength(6);
    expect(sleeps).toEqual([5000, 10000, 20000, 40000, 80000]);
  });

  it('skips a verb whose page is 404 without caching it', async () => {
    const gone = entries[0].slug;
    const { db, deps } = setup({ fetchPage: async (url) => { if (url.includes(gone)) throw httpError(404); return pageOf(url); } });
    const { report, version } = await runSync(deps, opts);
    expect(version).toBe(1);
    expect(report).toContain(`skipped ${gone}: page 404`);
    expect(count(db, `SELECT COUNT(*) c FROM pealim_pages WHERE slug = '${gone}'`)).toBe(0);
  });

  it('refuses to publish an empty dataset', async () => {
    const { db, deps } = setup({ fetchPage: async () => { throw httpError(404); } });
    await expect(runSync(deps, opts)).rejects.toThrow('refusing to publish an empty dataset');
    expect(active(db)).toBeUndefined();
  });

  it('skips an entry whose source url is not on pealim.com', async () => {
    const bad = entries.map((e, i) => (i === 0 ? { ...e, sourceUrl: 'https://evil.example/dict/x/' } : e));
    const { deps, fetched } = setup({ entries: bad, words: [] });
    const { report } = await runSync(deps, opts);
    expect(fetched).toHaveLength(entries.length - 1);
    expect(report).toContain(`skipped ${entries[0].slug}: source url is not`);
  });

  it('reads pealim with SELECT statements only', async () => {
    const { deps, pealimSql } = setup();
    await runSync(deps, opts);
    expect(pealimSql.length).toBeGreaterThan(0);
    for (const s of pealimSql) expect(isSingleSelect(s)).toBe(true);
  });

  it('a dry run writes no data and no version', async () => {
    const { db, deps } = setup();
    const { report, version } = await runSync(deps, { ...opts, dryRun: true });
    expect(version).toBeNull();
    expect(report).toContain('dry run: nothing written');
    expect(active(db)).toBeUndefined();
    expect(count(db, 'SELECT COUNT(*) c FROM roots')).toBe(0);
    expect(count(db, 'SELECT COUNT(*) c FROM pealim_pages')).toBe(0);
    expect(count(db, 'SELECT COUNT(*) c FROM pealim_word_pages')).toBe(0);
  });

  it('reads no entry with conjugations as a word (a passive-only verb)', async () => {
    const { deps, pealimSql } = setup();
    await runSync(deps, opts);
    const wordSql = pealimSql.filter((q) => q.includes('is_verb = 0'));
    expect(wordSql.length).toBeGreaterThan(0);
    expect(wordSql.every((q) => q.includes("json_extract(data, '$.voices') IS NULL"))).toBe(true);
  });

  it('--limit fetches only the word pages of its own roots, matched by normalized root', async () => {
    // The word spells its root with hyphens, the verb with maqafs; both have the root key דבר.
    const verb = entries.find((e) => e.slug === '2-ledaber')!;
    const spelled = { ...words.find((w) => w.slug === '6000-dibur')!, root: 'ד-ב-ר' };
    const other = words.find((w) => w.slug === '2832-sviva')!;
    const { deps, fetched } = setup({ entries: [verb], words: [spelled, other] });
    await runSync(deps, { ...opts, limit: 1 });
    expect(fetched.filter((u) => words.some((w) => u.includes(w.slug)))).toEqual(['https://www.pealim.com/dict/6000-dibur/']);
  });

  it('--limit reads fewer entries', async () => {
    const { deps, fetched } = setup({ words: [] });
    await runSync(deps, { ...opts, limit: 2 });
    expect(fetched).toHaveLength(2);
  });
});

describe('wranglerExec read-only guard', () => {
  const recorder = () => {
    const calls: { cmd: string; args: string[] }[] = [];
    const run = async (cmd: string, args: string[]) => {
      calls.push({ cmd, args });
      return { stdout: JSON.stringify([{ results: [{ n: 1 }], success: true }]) };
    };
    return { calls, ex: wranglerExec('remote', { readOnly: true, config: PEALIM_CONFIG, run }) };
  };

  it.each([
    'DELETE FROM entries',
    '  update entries set x = 1',
    'SELECT 1; DELETE FROM entries',
    'select 1;\nDROP TABLE entries',
    'SELECT 1 -- x\n; UPDATE entries SET x = 1',
    'SELECT 1 /* x */',
    'SELECT 1;;',
  ])('refuses %j without running anything', async (sql) => {
    const { calls, ex } = recorder();
    await expect(ex.query('pealim', sql)).rejects.toThrow(/SELECT/);
    expect(calls).toHaveLength(0);
  });

  it('refuses files without running anything', async () => {
    const { calls, ex } = recorder();
    await expect(ex.execFile('pealim', '/tmp/x.sql')).rejects.toThrow(/read-only/);
    expect(calls).toHaveLength(0);
  });

  it.each(['SELECT 1;', '  select * from entries'])('allows %j and runs the right argv', async (sql) => {
    const { calls, ex } = recorder();
    expect(await ex.query('pealim', sql)).toEqual([{ n: 1 }]);
    expect(calls).toEqual([{ cmd: 'npx', args: wranglerArgs('remote', 'pealim', { command: sql }, PEALIM_CONFIG) }]);
  });
});

describe('wranglerExec failures carry wrangler output', () => {
  const failing = (extra: { stdout?: string; stderr?: string; code?: number; signal?: string; killed?: boolean }) => async (): Promise<{ stdout: string }> => {
    throw Object.assign(new Error('Command failed: npx wrangler d1 execute pealim'), extra);
  };

  it('uses error.text and notes from the JSON on stdout (query)', async () => {
    const stdout = JSON.stringify({ error: { text: 'A request to the Cloudflare API failed.', notes: [{ text: 'The given account is not valid or is not authorized to access this service [code: 7403]' }], kind: 'error', code: 7403 } });
    const ex = wranglerExec('remote', { readOnly: true, run: failing({ stdout }) });
    const err = await ex.query('pealim', 'SELECT 1').catch((e: Error) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toContain('Command failed');
    expect((err as Error).message).toContain('7403');
    expect((err as Error).message).toContain('not authorized');
    expect((err as Error).cause).toBeInstanceOf(Error);
  });

  it('uses the same detail for execFile', async () => {
    const stdout = JSON.stringify({ error: { text: 'x', notes: [{ text: 'not authorized [code: 7403]' }] } });
    const ex = wranglerExec('remote', { run: failing({ stdout }) });
    await expect(ex.execFile('binyanim', 'f.sql')).rejects.toThrow(/7403/);
  });

  it('appends plain stderr text', async () => {
    const ex = wranglerExec('local', { run: failing({ stderr: 'no such table: entries\n' }) });
    await expect(ex.query('pealim', 'SELECT 1')).rejects.toThrow(/Command failed[\s\S]*no such table: entries/);
  });

  it('reports exit code and no output when wrangler printed nothing', async () => {
    const ex = wranglerExec('local', { run: failing({ stdout: '', stderr: '', code: 1 }) });
    const err = (await ex.query('binyanim', 'INSERT INTO t VALUES (1)').catch((e: Error) => e)) as Error;
    expect(err.message).toContain('exit code 1');
    expect(err.message).toContain('no output from wrangler');
    expect(err.cause).toBeInstanceOf(Error);
  });

  it('reports signal and killed', async () => {
    const ex = wranglerExec('local', { run: failing({ signal: 'SIGKILL', killed: true }) });
    const err = (await ex.execFile('binyanim', 'f.sql').catch((e: Error) => e)) as Error;
    expect(err.message).toContain('SIGKILL');
    expect(err.message).toContain('killed');
  });

  it('does not repeat stderr that Node already put in its message', async () => {
    const run = async (): Promise<{ stdout: string }> => {
      throw Object.assign(new Error('Command failed: npx wrangler\nno such table: entries'), { stderr: 'no such table: entries\n', stdout: '', code: 1 });
    };
    const ex = wranglerExec('local', { run });
    const err = (await ex.query('binyanim', 'SELECT 1').catch((e: Error) => e)) as Error;
    expect(err.message.split('no such table: entries')).toHaveLength(2);
    expect(err.message).toContain('exit code 1');
  });
});

describe('wranglerArgs', () => {
  it('builds the pealim read command with --config and --remote', () => {
    const argv = wranglerArgs('remote', 'pealim', { command: 'SELECT 1' }, PEALIM_CONFIG);
    expect(PEALIM_CONFIG).toBe('scripts/sync/pealim.wrangler.jsonc');
    expect(argv).toEqual(['wrangler', 'd1', 'execute', 'pealim', '--remote', '--config', 'scripts/sync/pealim.wrangler.jsonc', '--json', '--command', 'SELECT 1']);
  });
  it('uses no --config for the project database', () => {
    expect(wranglerArgs('local', 'binyanim', { file: 'a.sql' })).toEqual(['wrangler', 'd1', 'execute', 'binyanim', '--local', '-y', '--file', 'a.sql']);
  });
});

describe('parseArgs', () => {
  it('parses flags', () => {
    expect(parseArgs(['--target=local', '--delay=10', '--limit=3', '--dry-run'])).toEqual({ target: 'local', delayMs: 10, limit: 3, dryRun: true });
    expect(parseArgs(['--target=remote'])).toEqual({ target: 'remote', delayMs: 3000, limit: null, dryRun: false });
    expect(parseArgs(['--target=remote', '--limit=3', '--dry-run'])).toMatchObject({ limit: 3, dryRun: true });
  });
  it('rejects bad input', () => {
    expect(() => parseArgs([])).toThrow(/--target/);
    expect(() => parseArgs(['--target=local', '--delay=abc'])).toThrow(/--delay must be a number/);
    expect(() => parseArgs(['--target=local', '--delay=-1'])).toThrow(/--delay must be a non-negative integer/);
    expect(() => parseArgs(['--target=local', '--limit='])).toThrow(/--limit requires a value/);
    expect(() => parseArgs(['--target=local', '--dryrun'])).toThrow(/unknown flag --dryrun/);
    for (const bad of ['0', '-1', '2.5']) expect(() => parseArgs(['--target=local', `--limit=${bad}`])).toThrow(/--limit must be a positive integer/);
    expect(() => parseArgs(['--target=remote', '--limit=2'])).toThrow(/needs --dry-run/);
  });
});

describe('wantsHelp', () => {
  it('treats --help in any form as help, so the sync never runs', () => {
    expect(wantsHelp(['--help'])).toBe(true);
    expect(wantsHelp(['--help=x'])).toBe(true);
    expect(wantsHelp(['--target=local', '--help='])).toBe(true);
    expect(wantsHelp(['--target=local', '--help=x'])).toBe(true);
  });
  it('is false without --help', () => {
    expect(wantsHelp([])).toBe(false);
    expect(wantsHelp(['--target=local', '--dry-run'])).toBe(false);
    expect(wantsHelp(['--helper'])).toBe(false);
  });
});
