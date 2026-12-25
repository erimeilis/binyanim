import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { describe, expect, it } from 'vitest';
import { buildRows, type PealimEntry } from '@/scripts/sync/build-rows';
import { buildWords } from '@/scripts/sync/build-words';
import { emitDataSql, emitSwapSql } from '@/scripts/sync/emit-sql';
import { fillMeanings } from '@/scripts/sync/fill-local';
import { meaningLines, meaningReport, translate } from '@/scripts/sync/meanings';
import { parsePealimPage } from '@/scripts/sync/pealim-page';
import { fixtureWords } from '@/test/helpers/fixtureWords';
import { migrate } from '@/test/helpers/migrate';

const entries: PealimEntry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));
const pages = new Map(entries.map((e) => [e.slug, parsePealimPage(readFileSync(`test/fixtures/${e.slug}.html`, 'utf8'))]));
const speak = { en: 'to speak, to talk', uk: 'говорити', ro: 'a vorbi' };
const verb = (res: ReturnType<typeof buildRows>, ref: string) => res.verbs.find((v) => v.ref === ref)!;

describe('meanings in other languages', () => {
  it('fill a verb and the words its search looks in; a missing one is null and reported', () => {
    const res = buildRows(entries, pages, undefined, { '2-ledaber:active': speak });
    expect(verb(res, '2-ledaber:active')).toMatchObject({ meanings: { uk: 'говорити', ro: 'a vorbi' }, meaningWords: { uk: ' говорити ', ro: ' a vorbi ' } });
    expect(verb(res, '1-lichtov:active')).toMatchObject({ meanings: { uk: null, ro: null }, meaningWords: { uk: null, ro: null } });
    expect(res.meanings.missing).toContain('1-lichtov:active');
    expect(res.meanings.missing).not.toContain('2-ledaber:active');
    expect(res.meanings.stale).toEqual([]);
  });
  it('report a translation whose English has changed, and still use it', () => {
    const res = buildRows(entries, pages, undefined, { '2-ledaber:active': { ...speak, en: 'to say' } });
    expect(res.meanings.stale).toEqual(['2-ledaber:active']);
    expect(verb(res, '2-ledaber:active').meanings.uk).toBe('говорити');
  });
  it('make a line for a barely used passive from its active verb, not searched by meaning', () => {
    const passives = { translations: {}, unused: new Set(['2-ledaber']) };
    const res = buildRows(entries, pages, passives, { '2-ledaber:active': speak });
    const lemma = verb(res, '2-ledaber:active').lemma;
    expect(verb(res, '2-ledaber:passive')).toMatchObject({
      meanings: { uk: `рідковживане; пасив до ${lemma} — говорити`, ro: `rar folosit; pasivul lui ${lemma} — a vorbi` },
      meaningWords: { uk: null, ro: null },
    });
    expect(res.meanings.missing).not.toContain('2-ledaber:passive');
    expect(verb(buildRows(entries, pages, passives, {}), '2-ledaber:passive').meanings).toEqual({ uk: null, ro: null });
  });
  it('fill words by slug', () => {
    const entry = { slug: '6000-dibur', root: 'ד־ב־ר', lemma: 'דיבור', translation: 'speech', sourceUrl: 'u', kind: null };
    const [w] = buildWords([entry], new Map(), new Set(['דבר']), { '6000-dibur': { en: 'speech', uk: 'мовлення', ro: 'vorbire' } });
    expect(w.meanings).toEqual({ uk: 'мовлення', ro: 'vorbire' });
  });
  it('never read a key off the object prototype', () => {
    expect(translate('constructor', 'x', {})).toEqual({ uk: null, ro: null });
    expect(meaningReport([{ key: 'constructor', english: 'x' }], {})).toEqual({ missing: ['constructor'], stale: [] });
  });
  it('are listed in the sync report with the file to edit', () => {
    expect(meaningLines('word', { missing: ['a'], stale: ['b'] })).toEqual([
      'no uk/ro meaning a: add it to content/meanings/words.ts',
      'stale meaning b: its English has changed, check it in content/meanings/words.ts',
      'word meanings without uk/ro: 1, stale: 1',
    ]);
  });
});

describe('meanings:local', () => {
  it('gives a synced database the same columns a sync would, and touches nothing else', async () => {
    const verbs = { '2-ledaber:active': speak, '2-ledaber:passive': { en: 'x', uk: "обговорюватися (о'к)", ro: 'a fi discutat' } };
    const words = { '6000-dibur': { en: 'speech', uk: 'мовлення', ro: 'vorbire' } };
    const plain = buildRows(entries, pages);
    const load = (res: typeof plain) => {
      const db = new Database(':memory:');
      migrate(db);
      for (const f of emitDataSql(res, 3, fixtureWords(res))) db.exec(f);
      db.exec(emitSwapSql(3).join(';\n'));
      return db;
    };
    const filled = load(plain);
    const { statements, report } = await fillMeanings({ query: async <T,>(q: string) => filled.prepare(q).all() as T[] }, verbs, words);
    filled.exec(statements.join(';\n'));
    const dump = (db: Database.Database) => db.prepare('SELECT * FROM verbs ORDER BY id').all();
    expect(dump(filled)).toEqual(dump(load(buildRows(entries, pages, undefined, verbs))));
    expect(filled.prepare("SELECT translation_uk AS uk, translation_ro AS ro, lemma_plain AS plain, translation_words AS en, translation_words_uk AS ukWords, translation_words_ro AS roWords FROM words WHERE slug = '6000-dibur'").get()).toEqual({
      uk: 'мовлення', ro: 'vorbire', plain: 'דיבור', en: ' speech talk speaking talking ', ukWords: ' мовлення ', roWords: ' vorbire ',
    });
    expect(report).toContain('verb meanings without uk/ro:');
    // A sync that finishes between the reads and the writes keeps its own rows.
    const synced = load(plain);
    const late = await fillMeanings({ query: async <T,>(q: string) => synced.prepare(q).all() as T[] }, verbs, words);
    for (const f of emitDataSql({ ...plain, verbs: [...plain.verbs].reverse() }, 4, fixtureWords(plain, {}))) synced.exec(f);
    synced.exec(emitSwapSql(4).join(';\n'));
    const v4 = () => synced.prepare('SELECT * FROM verbs WHERE version = 4 ORDER BY id').all();
    const before = v4();
    synced.exec(late.statements.join(';\n'));
    expect(before.length).toBeGreaterThan(0);
    expect(v4()).toEqual(before);
  });
  it('says so when the database has no data', async () => {
    await expect(fillMeanings({ query: async () => [] })).rejects.toThrow('has no data');
  });
});
