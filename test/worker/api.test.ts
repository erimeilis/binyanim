import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { SAME_MEANING } from '@/content/same-meaning';
import { SHAPES } from '@/content/shapes';
import { buildRows, type PealimEntry } from '@/scripts/sync/build-rows';
import { emitDataSql, emitSwapSql } from '@/scripts/sync/emit-sql';
import { parsePealimPage } from '@/scripts/sync/pealim-page';
import type { Lang } from '@/src/shared/lang';
import type { RootListItem, RootStats, RootView, SearchHit, ShapeCounts, ShapeView, VerbHit } from '@/src/shared/types';
import app from '@/src/worker/index';
import { getRoot, getShape, shapeCounts } from '@/src/worker/queries';
import { formSearchSql, search as searchDb } from '@/src/worker/search';
import { d1 } from '@/test/helpers/d1';
import { fixtureWords } from '@/test/helpers/fixtureWords';
import { migrate } from '@/test/helpers/migrate';

const entries: PealimEntry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));
const pages = new Map(entries.map((e) => [e.slug, parsePealimPage(readFileSync(`test/fixtures/${e.slug}.html`, 'utf8'))]));
const result = buildRows(entries, pages);

let env: { DB: D1Database; ASSETS: Fetcher };

beforeAll(() => {
  const db = new Database(':memory:');
  migrate(db);
  for (const f of emitDataSql(result, 1, fixtureWords(result))) db.exec(f);
  db.exec(emitSwapSql(1).join(';\n'));
  const nfc = (s: string) => s.normalize('NFC');
  const addRoot = (root: string, key: string, id: number, slug: string) => {
    db.prepare('INSERT INTO roots VALUES (1, ?, ?, ?, ?, ?, ?, 1)').run(nfc(key), nfc(root), 'שבר', 'ש', '[]', '[]');
    db.prepare("INSERT INTO verbs VALUES (1, ?, ?, 'paal', 'active', ?, NULL, 'x', 'x', NULL, ' ', 'https://example.test', NULL, NULL, NULL, NULL)").run(id, nfc(key), slug);
  };
  addRoot('שׁ־ב־ר', 'שׁבר', 9001, 'shin-break');
  addRoot('שׂ־ב־ר', 'שׂבר', 9002, 'sin-break');
  db.prepare("INSERT INTO roots VALUES (1, 'קקק', 'ק־ק־ק', 'קקק', 'ק', '[]', '[]', 60)").run();
  for (let i = 0; i < 60; i++) {
    db.prepare("INSERT INTO verbs VALUES (1, ?, 'קקק', 'paal', 'active', ?, NULL, 'קקק', ?, 'cap', ' cap ', 'https://example.test', NULL, NULL, NULL, NULL)").run(9100 + i, `cap-${i}`, `קקק${i}`.replace(/\d/g, 'ק'));
  }
  // Two nouns of the shape qitlon, outside the fixture's roots' own words: a masculine one with a plural in ־וֹת, and
  // one of unknown gender with the same ending (never counted as masculine).
  const addWord = db.prepare(
    "INSERT INTO words (version, slug, root_key, lemma, translation, pos, gender, pattern, pattern_key, source_url, page_missing, plural) VALUES (1, ?, 'קקק', ?, ?, 'noun', ?, 'kitlon', 'qitlon', ?, ?, ?)",
  );
  addWord.run('w-window', nfc('חַלּוֹן'), 'window', 'masculine', 'https://www.pealim.com/dict/w-window/', 0, nfc('חַלּוֹנוֹת'));
  addWord.run('w-unknown', nfc('אַלּוֹן'), 'oak', null, 'https://www.pealim.com/dict/w-unknown/', 1, nfc('אַלּוֹנוֹת'));
  env = { DB: d1(db), ASSETS: {} as any };
});

const raw = (path: string) => app.request(path, {}, env);
const get = async (path: string) => (await raw(path)).json() as any;
const search = async (q: string): Promise<VerbHit[]> => get('/api/search?q=' + encodeURIComponent(q));
/** The search as the site asks for it: verbs, then other words. */
const searchAll = async (q: string, lang = 'en'): Promise<SearchHit[]> => get(`/api/search?q=${encodeURIComponent(q)}&words=1&lang=${lang}`);
const slugs = (hits: SearchHit[]) => hits.map((h) => h.slug);

describe('GET /api/root/:key', () => {
  it('returns all verbs of a root', async () => {
    const root = (await get('/api/root/' + encodeURIComponent('דבר'))) as RootView;
    expect(root.verbs.map((v) => v.binyan).sort()).toEqual(['hifil', 'hufal', 'piel', 'pual']);
    expect(root.radicals).toHaveLength(3);
    const pual = root.verbs.find((v) => v.binyan === 'pual')!;
    expect(pual.activeTranslation).toBe('to speak, to talk');
    expect(pual.activeLemma).toBe(root.verbs.find((v) => v.binyan === 'piel')!.lemma);
    expect(root.verbs.find((v) => v.binyan === 'piel')!.activeLemma).toBeNull();
    expect(root.verbs[0].forms[0].slot).toBe('present.ms');
  });
  it('carries the comment on a verb that shares a meaning with another of its root in that language', async () => {
    const db = new Database(':memory:');
    migrate(db);
    db.prepare("INSERT INTO roots VALUES (1, 'ארך', 'א־ר־ך', 'ארכ', 'א', '[]', '[]', 3)").run();
    const add = db.prepare("INSERT INTO verbs VALUES (1, ?, 'ארך', ?, ?, ?, NULL, 'x', 'x', ?, ' ', 'https://example.test', ?, ?, NULL, NULL)");
    add.run(1, 'paal', 'active', '156-leeroch', 'to last, to endure', 'тривати, продовжуватися', 'a dura, a ține');
    add.run(2, 'hitpael', 'active', '158-lehitarech', 'to be extended, to last', 'подовжуватися, тривати', 'a se prelungi, a dura');
    add.run(3, 'hufal', 'passive', '157-lehaarich', 'to be extended, to be prolonged', 'бути продовженим', 'a fi extins, a fi prelungit');
    add.run(4, 'hifil', 'active', '157-lehaarich', 'to extend, to prolong', 'подовжувати', 'a extinde, a prelungi');
    db.exec(emitSwapSql(1).join(';\n'));
    const group = SAME_MEANING.find((c) => c.verbs.includes('156-leeroch:active'))!;
    expect(group.verbs).toContain('157-lehaarich:passive');
    const comments = async (lang: Lang) =>
      Object.fromEntries((await getRoot(d1(db), 'ארך', lang))!.verbs.map((v) => [v.binyan, v.comment]));
    expect(await comments('en')).toEqual({ paal: group.en, hitpael: group.en, hufal: group.en, hifil: undefined });
    // In Romanian and Ukrainian the Huf'al has a meaning of its own.
    for (const lang of ['ro', 'uk'] as const) {
      expect(group[lang]).toBeDefined();
      expect(await comments(lang)).toEqual({ paal: group[lang], hitpael: group[lang], hufal: undefined, hifil: undefined });
    }
    // Two verbs shown in English for want of a translation do not share a Romanian meaning.
    db.exec("UPDATE verbs SET translation_ro = NULL WHERE binyan IN ('paal', 'hitpael')");
    expect(Object.values(await comments('ro'))).toEqual([undefined, undefined, undefined, undefined]);
  });
  it('404s on an unknown root', async () => {
    const res = await raw('/api/root/xyz');
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'not found' });
  });
  it('404s on malformed percent-encoding', async () => {
    const res = await raw('/api/root/%E0%A4%A');
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'not found' });
  });
  it('resolves a root key written the Pealim way, pointed, or not NFC', async () => {
    // The last one is pointed in Pealim's order (letter + dagesh + vowel), which is not NFC.
    for (const k of ['ד־ב־ר', 'ד-ב-ר', 'דִּבֵּר', '\u05D3\u05BC\u05B4\u05D1\u05BC\u05B5\u05E8']) {
      const res = await raw('/api/root/' + encodeURIComponent(k));
      expect(res.status, k).toBe(200);
      expect(((await res.json()) as RootView).key).toBe('דבר');
    }
    // U+FB2A (shin with its dot, one code point) is not NFC; it names the shin root.
    const shin = (await get('/api/root/' + encodeURIComponent('\uFB2Aבר'))) as RootView;
    expect(shin.verbs.map((v) => v.slug)).toEqual(['shin-break']);
  });
  it('404s on a malformed escape after an otherwise valid key, as the client does', async () => {
    for (const path of ['/api/root/' + encodeURIComponent('דבר') + '%E0', '/api/root/' + encodeURIComponent('דבר') + '%ZZ']) {
      const res = await raw(path);
      expect(res.status, path).toBe(404);
      expect(await res.json()).toEqual({ error: 'not found' });
    }
  });
  it('404s on a key with a character a root may not hold (spaces included), instead of aliasing a real root', async () => {
    for (const k of ['abcדבר123', 'דבר!', 'ד ב ר', 'דבר.', '־', 'ד׀ב׀ר']) {
      const res = await raw('/api/root/' + encodeURIComponent(k));
      expect(res.status, k).toBe(404);
      expect(await res.json()).toEqual({ error: 'not found' });
    }
  });
  it('keeps shin and sin roots apart', async () => {
    const shin = (await get('/api/root/' + encodeURIComponent('שׁבר'))) as RootView;
    const sin = (await get('/api/root/' + encodeURIComponent('שׂבר'))) as RootView;
    expect(shin.verbs.map((v) => v.slug)).toEqual(['shin-break']);
    expect(sin.verbs.map((v) => v.slug)).toEqual(['sin-break']);
  });
});

describe('GET /api/search', () => {
  it('finds a form with or without niqqud', async () => {
    for (const q of ['דיברתי', 'דִּבַּרְתִּי', 'דברתי']) {
      expect((await search(q))[0]).toMatchObject({ key: 'דבר', binyan: 'piel', matched: { kind: 'form', slot: 'past.1s' } });
    }
  });
  it('finds an imperative by its everyday spelling', async () => {
    for (const q of ['היכנס', 'היכנס!']) {
      expect((await search(q))[0], q).toMatchObject({ slug: '918-lehikanes', matched: { kind: 'form', slot: 'imperative.2ms' } });
    }
    expect((await search('היכנסו'))[0]).toMatchObject({ slug: '918-lehikanes', matched: { kind: 'form', slot: 'imperative.2mp' } });
    expect((await search('כתוב'))[0]).toMatchObject({ slug: '1-lichtov', matched: { kind: 'form', slot: 'imperative.2ms' } });
  });
  it('ignores final letters: a regular letter at the end, a final letter inside (plan: דברים vs דברימ)', async () => {
    expect(await search('דברימ')).toEqual(await search('דברים'));
    const clean = await search('דיברתם');
    expect(clean[0]).toMatchObject({ slug: '2-ledaber', matched: { kind: 'form', slot: 'past.2mp' } });
    expect(await search('דיברתמ')).toEqual(clean);
    expect(await search('לתרגמ')).toEqual(await search('לתרגם'));
    expect((await search('לתרגמ'))[0]).toMatchObject({ slug: '2401-letargem', matched: { kind: 'form', slot: 'infinitive' } });
    expect(await search('תרגםתי')).toEqual(await search('תרגמתי'));
    expect((await search('תרגםתי'))[0]).toMatchObject({ slug: '2401-letargem', matched: { kind: 'form', slot: 'past.1s' } });
  });
  it('finds a root however it is written', async () => {
    for (const q of ['ד־ב־ר', 'ד-ב-ר', 'ד ב ר', 'דבר']) {
      const hits = await search(q);
      expect(hits.length).toBeGreaterThan(0);
      expect(hits.every((h) => h.key === 'דבר')).toBe(true);
    }
  });
  it('searches translations', async () => {
    expect((await search('SPEAK,')).map((h) => h.slug)).toContain('2-ledaber');
    expect((await search('speak'))[0].matched.kind).toBe('translation');
  });
  it('returns both shin and sin roots for an unpointed shin', async () => {
    const keys = (await search('שבר')).map((h) => h.key);
    expect(keys).toContain('שׁבר'.normalize('NFC'));
    expect(keys).toContain('שׂבר'.normalize('NFC'));
  });
  it('returns [] for empty, digit-only and mixed input', async () => {
    expect(await search('')).toEqual([]);
    expect(await search('123')).toEqual([]);
    expect(await search('%')).toEqual([]);
    expect(await search('!!!')).toEqual([]);
  });
  it('searches the Hebrew part of mixed input', async () => {
    expect(await search('speak דבר')).toEqual(await search('דבר'));
  });
  it('maps a final letter in a root query', async () => {
    const hits = await search('תרגם');
    expect(hits.some((h) => h.key === 'תרגם' && h.matched.kind !== 'translation')).toBe(true);
  });
  it('ignores punctuation, dash variants, maqaf with niqqud and trailing !', async () => {
    const clean = await search('דבר');
    for (const q of ['דברתי!', 'דִּ־בַּ־ר', 'ד–ב–ר', 'ד—ב—ר', 'ד‑ב‑ר', 'ד−ב−ר', 'ד־ב־ר', 'דבר.', '"דבר"', "'דבר?", 'דבר, ']) {
      const expected = q.startsWith('דברתי') ? await search('דברתי') : clean;
      expect(await search(q), q).toEqual(expected);
    }
  });
  it('returns a lemma hit and de-duplicates form > root > lemma', async () => {
    const lemma = (await search('לדב'))[0];
    expect(lemma).toMatchObject({ slug: '2-ledaber', matched: { kind: 'lemma' } });
    const hits = await search('לדבר');
    expect(hits[0]).toMatchObject({ slug: '2-ledaber', matched: { kind: 'form', slot: 'infinitive' } });
    expect(new Set(hits.map((h) => h.verbId)).size).toBe(hits.length);
    const rootHits = await search('דבר');
    expect(rootHits.some((h) => h.matched.kind === 'root')).toBe(true);
  });
  it('does not treat LIKE wildcards as wildcards', async () => {
    expect(await search('_')).toEqual([]);
    expect(await search('ד_ר')).toEqual(await search('דר'));
    expect(await search('ד%')).toEqual(await search('ד'));
    expect(await search('sp_ak')).toEqual(await search('sp ak'));
  });
  it('caps hits at 50', async () => {
    expect(await search('קק')).toHaveLength(50);
    expect(await search('cap')).toHaveLength(50);
  });
  it('never errors on oversized input', async () => {
    expect(await search('a'.repeat(101))).toEqual([]);
    const words = Array.from({ length: 30 }, (_, i) => 'speak' + 'x'.repeat(i % 3)).join(' ');
    expect((await raw('/api/search?q=' + encodeURIComponent(words))).status).toBe(200);
    expect((await raw('/api/search?q=' + encodeURIComponent('ד'.repeat(40)))).status).toBe(200);
    expect((await raw('/api/search?q=' + encodeURIComponent('x'.repeat(60)))).status).toBe(200);
    expect((await raw('/api/search?q=' + encodeURIComponent('ד'.repeat(40)))).status).toBe(200);
  });
  it('gives one hit per verb', async () => {
    const hits = await search('דבר');
    expect(new Set(hits.map((h) => h.verbId)).size).toBe(hits.length);
  });
});

describe('searching words that are not verbs', () => {
  it('finds a word by its spelling, with or without points, or in its plain final letters', async () => {
    for (const q of ['דיבור', 'דִּיבּוּר']) {
      expect(await searchAll(q), q).toEqual([
        {
          key: 'דבר', root: 'ד־ב־ר', slug: '6000-dibur', lemma: 'דִּיבּוּר'.normalize('NFC'), translation: 'speech, talk; speaking, talking',
          pos: 'noun', gender: 'masculine', pattern: 'kittul', patternKey: 'qittul', sourceUrl: 'https://www.pealim.com/dict/6000-dibur/',
          plural: 'דִּבּוּרִים'.normalize('NFC'), matched: { kind: 'lemma' },
        },
      ]);
    }
  });
  it('gives the words of a root after its verbs', async () => {
    const hits = await searchAll('דבר');
    expect(slugs(hits).at(-1)).toBe('6000-dibur');
    expect(hits.at(-1)!.matched.kind).toBe('root');
    expect(hits.slice(0, -1).every((h) => 'verbId' in h)).toBe(true);
  });
  it('finds the beginning of a word only when nothing else is found', async () => {
    expect(slugs(await searchAll('דיבו'))).toEqual(['6000-dibur']);
    expect(slugs(await searchAll('דיברתי'))).not.toContain('6000-dibur');
  });
  it('finds a word by its meaning, beside the verbs', async () => {
    expect(slugs(await searchAll('speech'))).toEqual(['6000-dibur']);
    const talk = await searchAll('TALK');
    expect(slugs(talk)).toEqual(expect.arrayContaining(['2-ledaber', '6000-dibur']));
    expect('verbId' in talk[0]).toBe(true);
  });
  it('does not send them to a page that does not ask for them', async () => {
    expect(await search('speech')).toEqual([]);
    expect((await search('talk')).every((h) => 'verbId' in h)).toBe(true);
  });
  it('finds nothing new, and does not fail, before a sync has filled what it looks in', async () => {
    const db = new Database(':memory:');
    migrate(db);
    db.exec("INSERT INTO meta VALUES ('active_version', '1')");
    db.prepare("INSERT INTO roots VALUES (1, 'כתב', 'כ־ת־ב', 'כתב', 'כ', '[]', '[]', 1)").run();
    db.prepare("INSERT INTO words (version, slug, root_key, lemma, translation, pos, source_url) VALUES (1, 'a', 'כתב', 'מִכְתָּב', 'letter', 'noun', 'https://example.test')").run();
    for (const q of ['letter', 'מכתב']) expect(await searchDb(d1(db), q), q).toEqual([]);
  });
});

describe('words with a root', () => {
  it('returns the nouns, adjectives, … of a root with their part of speech, gender and pattern', async () => {
    const root = (await get('/api/root/' + encodeURIComponent('דבר'))) as RootView;
    expect(root.words).toEqual([
      {
        slug: '6000-dibur', lemma: 'דִּיבּוּר'.normalize('NFC'), translation: 'speech, talk; speaking, talking',
        pos: 'noun', gender: 'masculine', pattern: 'kittul', patternKey: 'qittul', sourceUrl: 'https://www.pealim.com/dict/6000-dibur/',
        plural: 'דִּבּוּרִים'.normalize('NFC'),
      },
    ]);
  });
  it('gives an empty list for a root without words', async () => {
    const root = (await get('/api/root/' + encodeURIComponent('כתב'))) as RootView;
    expect(root.words).toEqual([]);
  });
});

describe('GET /api/mishkalim', () => {
  it('counts the words of every shape, zeros included', async () => {
    const res = await raw('/api/mishkalim');
    expect(res.status).toBe(200);
    const counts = (await res.json()) as ShapeCounts;
    expect(Object.keys(counts).sort()).toEqual(SHAPES.map((s) => s.id).sort());
    expect(counts.qittul.words).toBe(1);
    expect(counts.mequla).toEqual({ words: 0, masculine: 0, masculineOt: 0 });
  });
  it('counts masculine nouns with a plural, and those of them in ־וֹת; a noun of unknown gender is in neither', async () => {
    const counts = (await get('/api/mishkalim')) as ShapeCounts;
    expect(counts.qitlon).toEqual({ words: 2, masculine: 1, masculineOt: 1 });
    expect(counts.qittul).toEqual({ words: 1, masculine: 1, masculineOt: 0 });
  });
});

describe('GET /api/mishkal/:id', () => {
  it("returns a shape's words with their root and plural", async () => {
    const shape = (await get('/api/mishkal/qittul')) as ShapeView;
    expect(shape.id).toBe('qittul');
    expect(shape.lang).toBeUndefined();
    expect(shape.words).toEqual([
      {
        slug: '6000-dibur', lemma: 'דִּיבּוּר'.normalize('NFC'), translation: 'speech, talk; speaking, talking',
        pos: 'noun', gender: 'masculine', pattern: 'kittul', patternKey: 'qittul', sourceUrl: 'https://www.pealim.com/dict/6000-dibur/',
        plural: 'דִּבּוּרִים'.normalize('NFC'), rootKey: 'דבר', root: 'ד־ב־ר',
      },
    ]);
  });
  it('orders the words by root, then by word, and gives no link for a missing page', async () => {
    const shape = (await get('/api/mishkal/qitlon')) as ShapeView;
    expect(shape.words.map((w) => w.slug)).toEqual(['w-unknown', 'w-window']);
    expect(shape.words.map((w) => w.sourceUrl)).toEqual([null, 'https://www.pealim.com/dict/w-window/']);
    expect(shape.words[0].gender).toBeNull();
  });
  it('carries the language and marks a meaning still in English', async () => {
    const shape = (await get('/api/mishkal/qitlon?lang=uk')) as ShapeView;
    expect(shape.lang).toBe('uk');
    expect(shape.words.map((w) => [w.translation, w.english])).toEqual([['oak', true], ['window', true]]);
    expect(((await get('/api/mishkal/qitlon?lang=xx')) as ShapeView).lang).toBeUndefined();
  });
  it('returns a shape without words as an empty list', async () => {
    const res = await raw('/api/mishkal/mequla');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ id: 'mequla', words: [] });
  });
  it.each(['nope', 'QITTUL', 'constructor', encodeURIComponent("qittul' OR '1'='1")])('answers 404 for %s', async (id) => {
    const res = await raw('/api/mishkal/' + id);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'not found' });
  });
  it('finds an adjective by its pattern name and a noun by its key in one shape', async () => {
    const db = new Database(':memory:');
    migrate(db);
    db.exec("INSERT INTO meta VALUES ('active_version', '1')");
    db.prepare("INSERT INTO roots VALUES (1, 'כתב', 'כ־ת־ב', 'כתב', 'כ', '[]', '[]', 1)").run();
    const add = db.prepare("INSERT INTO words (version, slug, root_key, lemma, translation, pos, gender, pattern, pattern_key, source_url) VALUES (1, ?, 'כתב', ?, 'x', ?, NULL, ?, ?, 'https://example.test')");
    add.run('a', 'א', 'adjective', 'kotel', null);
    add.run('b', 'ב', 'noun', 'kotel', 'qotel');
    add.run('c', 'ג', 'noun', 'kotel', 'qotel-s'); // a segolate: another shape under the same name
    add.run('d', 'ד', 'adverb', 'kotel', null);
    add.run('e', 'ה', 'adjective', 'qotel', null); // a noun key is no adjective name
    expect((await getShape(d1(db), 'qotel'))!.words.map((w) => w.slug)).toEqual(['a', 'b']);
    expect((await getShape(d1(db), 'qotel-s'))!.words.map((w) => w.slug)).toEqual(['c']);
    const counts = await shapeCounts(d1(db));
    expect([counts.qotel.words, counts['qotel-s'].words]).toEqual([2, 1]);
  });
  it('reads only the active version', async () => {
    const db = new Database(':memory:');
    migrate(db);
    db.exec("INSERT INTO meta VALUES ('active_version', '2')");
    for (const v of [1, 2]) {
      db.prepare("INSERT INTO roots VALUES (?, 'כתב', 'כ־ת־ב', 'כתב', 'כ', '[]', '[]', 1)").run(v);
      db.prepare("INSERT INTO words (version, slug, root_key, lemma, pos, pattern, pattern_key, source_url) VALUES (?, ?, 'כתב', 'א', 'noun', 'kittul', 'qittul', 'https://example.test')").run(v, `v${v}`);
    }
    expect((await getShape(d1(db), 'qittul'))!.words.map((w) => w.slug)).toEqual(['v2']);
    expect((await shapeCounts(d1(db))).qittul.words).toBe(1);
  });
});

describe('GET /api/roots', () => {
  it('lists roots by first letter', async () => {
    const list = (await get('/api/roots?letter=' + encodeURIComponent('ד'))) as RootListItem[];
    expect(list[0]).toMatchObject({ key: 'דבר', binyanCount: 4 });
  });
  it('gives each root the meaning of its most basic active verb: Pi\'el before Hif\'il when there is no Pa\'al', async () => {
    const list = (await get('/api/roots?letter=' + encodeURIComponent('ד'))) as RootListItem[];
    expect(list.find((r) => r.key === 'דבר')!.meaning).toBe('to speak, to talk');
  });
  it('counts all roots and the productive ones (in 4 or more binyanim)', async () => {
    const stats = (await get('/api/roots/stats')) as RootStats;
    const letters = ['ד', 'כ', 'ע', 'י', 'ק', 'ש', 'ת'];
    const all = (await Promise.all(letters.map((l) => get('/api/roots?letter=' + encodeURIComponent(l))))).flat() as RootListItem[];
    expect(stats.roots).toBe(all.length);
    expect(stats.productive).toBe(all.filter((r) => r.binyanCount >= 4).length);
    expect(stats.productive).toBeGreaterThan(0);
    const dalet = all.filter((r) => r.key.startsWith('ד'));
    expect(stats.byLetter['ד']).toEqual({ roots: dalet.length, productive: dalet.filter((r) => r.binyanCount >= 4).length });
    expect(Object.values(stats.byLetter).reduce((n, c) => n + c.roots, 0)).toBe(stats.roots);
  });
  it('requires a letter', async () => {
    const res = await raw('/api/roots');
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'letter required' });
  });
});

describe('D1 errors', () => {
  const broken = {
    DB: {
      prepare: () => { throw new Error('D1_ERROR: database unavailable'); },
      batch: async () => { throw new Error('D1_ERROR: database unavailable'); },
    } as unknown as D1Database,
    ASSETS: {} as Fetcher,
  };
  it.each([
    '/api/root/' + encodeURIComponent('דבר'),
    '/api/search?q=' + encodeURIComponent('דבר'),
    '/api/search?q=speak',
    '/api/roots?letter=' + encodeURIComponent('ד'),
  ])('%s answers 503 JSON that no cache keeps', async (path) => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await app.request(path, {}, broken);
    expect(res.status).toBe(503);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ error: 'unavailable' });
    expect(errors).toHaveBeenCalled();
    errors.mockRestore();
  });
});

describe('Hebrew form search query plan', () => {
  it('looks up forms by (version, everyday) and (version, plain), never by version alone', () => {
    const db = new Database(':memory:');
    migrate(db);
    const steps = (db.prepare('EXPLAIN QUERY PLAN ' + formSearchSql('uk')).all('a', 'b', 'a', 'b') as { detail: string }[]).map((s) => s.detail);
    expect(steps).toContain('SEARCH f USING INDEX idx_forms_everyday (version=? AND everyday=?)');
    expect(steps).toContain('SEARCH f USING INDEX idx_forms_plain (version=? AND plain=?)');
    for (const s of steps) {
      expect(s).not.toMatch(/^SCAN f\b/);
      expect(s).not.toMatch(/^SEARCH f USING INDEX \w+ \(version=\?\)$/);
    }
  });
});

describe('getRoot during a swap', () => {
  // Version 2 holds the same data with the verb ids reversed, so forms of one version attach to the wrong verbs of the other.
  const reversed = { ...result, verbs: [...result.verbs].reverse() };
  const formOf = (slug: string, voice: string) => result.forms.find((f) => f.verbRef === `${slug}:${voice}` && f.slot === 'past.3ms')?.form;

  /** A D1 whose swap to version 2 lands just before the n-th call that reaches the database (a direct read or a batch). */
  const racing = (n: number) => {
    const db = new Database(':memory:');
    migrate(db);
    for (const f of emitDataSql(result, 1)) db.exec(f);
    db.exec(emitSwapSql(1).join(';\n'));
    for (const f of emitDataSql(reversed, 2)) db.exec(f);
    const inner = d1(db);
    let calls = 0;
    const tick = () => { if (++calls === n) db.exec(emitSwapSql(2).join(';\n')); };
    const wrap = (stmt: any): any => ({
      ...stmt,
      bind: (...args: unknown[]) => wrap(stmt.bind(...args)),
      first: async () => { tick(); return stmt.first(); },
      all: async () => { tick(); return stmt.all(); },
      run: async () => { tick(); return stmt.run(); },
    });
    const outer = {
      prepare: (sql: string) => wrap(inner.prepare(sql)),
      batch: async (statements: any[]) => { tick(); return inner.batch(statements); },
    } as unknown as D1Database;
    return { db: outer, calls: () => calls };
  };

  it.each([1, 2])('gives a verb once when the swap lands before call %i of a search by meaning', async (n) => {
    const r = racing(n);
    const slugs = (await searchDb(r.db, 'speak', 'uk')).map((h) => h.slug);
    expect(r.calls()).toBe(1);
    expect(slugs).toContain('2-ledaber');
    expect(new Set(slugs).size).toBe(slugs.length);
  });
  it.each([1, 2, 3])('never mixes versions when the swap lands before call %i', async (n) => {
    const r = racing(n);
    const root = (await getRoot(r.db, 'דבר'))!;
    expect(r.calls()).toBe(1);
    expect(root.verbs.length).toBeGreaterThan(0);
    for (const v of root.verbs) {
      expect(v.forms.find((f) => f.slot === 'past.3ms')?.form, `${v.slug}:${v.voice}`).toBe(formOf(v.slug, v.voice));
    }
  });
});

describe('languages', () => {
  const meanings = {
    '1-lichtov:active': { en: 'to write', uk: 'писати, пʼятнати', ro: 'a scrie, a învăța' },
    '2-ledaber:active': { en: 'to speak, to talk', uk: 'говорити', ro: 'a vorbi' },
    '2-ledaber:passive': { en: 'x', uk: 'обговорюватися', ro: 'a fi discutat' },
  };
  const lang = { DB: null as unknown as D1Database, ASSETS: {} as Fetcher };
  const unsynced = { DB: null as unknown as D1Database, ASSETS: {} as Fetcher };
  beforeAll(() => {
    const load = (source: typeof meanings | Record<string, never>) => {
      const db = new Database(':memory:');
      migrate(db);
      const rows = buildRows(entries, pages, undefined, source);
      for (const f of emitDataSql(rows, 1, fixtureWords(rows, {}))) db.exec(f);
      db.exec(emitSwapSql(1).join(';\n'));
      return db;
    };
    const db = load(meanings);
    db.prepare("UPDATE words SET translation_uk = 'мовлення' WHERE slug = '6000-dibur'").run();
    lang.DB = d1(db);
    unsynced.DB = d1(load({}));
  });
  const ask = async (path: string) => (await app.request(path, {}, lang)).json() as any;
  const slugs = async (q: string, l: string) => ((await ask(`/api/search?q=${encodeURIComponent(q)}&lang=${l}`)) as SearchHit[]).map((h) => h.slug);
  const dvr = '/api/root/' + encodeURIComponent('דבר');

  it('gives a root its meanings in the language, English where there is none yet', async () => {
    const uk = (await ask(dvr + '?lang=uk')) as RootView;
    const of = (r: RootView, b: string) => r.verbs.find((v) => v.binyan === b)!;
    expect(uk.lang).toBe('uk');
    expect(of(uk, 'piel').translation).toBe('говорити');
    expect(of(uk, 'pual')).toMatchObject({ translation: 'обговорюватися', activeTranslation: 'говорити' });
    expect(uk.words[0].translation).toBe('мовлення');
    const ro = (await ask(dvr + '?lang=ro')) as RootView;
    const en = (await ask(dvr)) as RootView;
    expect(of(ro, 'piel').translation).toBe('a vorbi');
    expect(ro.words[0].translation).toBe(en.words[0].translation);
    expect(of(ro, 'hifil').translation).toBe(of(en, 'hifil').translation);
  });
  it('marks a meaning that is English for want of a translation, and only that', async () => {
    const ro = (await ask(dvr + '?lang=ro')) as RootView;
    expect(ro.verbs.find((v) => v.binyan === 'piel')!.english).toBeUndefined();
    expect(ro.verbs.find((v) => v.binyan === 'hifil')!.english).toBe(true);
    expect(ro.words[0].english).toBe(true);
    expect(ro.verbs.find((v) => v.binyan === 'hufal')!.activeEnglish).toBe(true);
    expect(ro.verbs.find((v) => v.binyan === 'pual')!.activeEnglish).toBeUndefined();
    const en = (await ask(dvr)) as RootView;
    expect([...en.verbs, ...en.words].some((x) => 'english' in x)).toBe(false);
    const list = (await ask(`/api/roots?letter=${encodeURIComponent('ת')}&lang=uk`)) as RootListItem[];
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((r) => r.meaning === null || r.english)).toBe(true);
    expect(((await ask(`/api/roots?letter=${encodeURIComponent('ד')}&lang=uk`)) as RootListItem[])[0].english).toBeUndefined();
    const hits = (await ask('/api/search?q=vanquish&lang=uk')) as SearchHit[];
    expect(hits[0]).toMatchObject({ translation: 'to vanquish, to exterminate', english: true });
    // The page already shows this meaning in English, so the search does not leave it.
    expect(hits[0].lang).toBeUndefined();
  });
  it('marks a root note that has no translation as English', async () => {
    const db = new Database(':memory:');
    migrate(db);
    for (const f of emitDataSql(result, 1)) db.exec(f);
    db.exec(emitSwapSql(1).join(';\n'));
    const known = JSON.parse((db.prepare("SELECT notes FROM roots WHERE key = 'עלה'").get() as { notes: string }).notes)[0];
    db.prepare("UPDATE roots SET notes = ? WHERE key = 'עלה'").run(JSON.stringify([known, { text: 'A new note.', radical: 1 }]));
    expect((await getRoot(d1(db), 'עלה', 'uk'))!.notes.map((n) => n.english)).toEqual([undefined, true]);
    expect((await getRoot(d1(db), 'עלה', 'en'))!.notes.map((n) => n.english)).toEqual([undefined, undefined]);
  });
  it('treats an unknown language as English', async () => {
    expect(await ask(dvr + '?lang=xx')).toEqual(await ask(dvr));
    expect((await ask(dvr)).lang).toBeUndefined();
  });
  it('translates root notes in place, so breakdowns still point at the right one', async () => {
    const path = '/api/root/' + encodeURIComponent('עלה');
    const en = (await ask(path)) as RootView;
    const uk = (await ask(path + '?lang=uk')) as RootView;
    expect(en.notes.length).toBeGreaterThan(0);
    expect(uk.notes.map((n) => n.radical)).toEqual(en.notes.map((n) => n.radical));
    for (const n of uk.notes) expect(n.text).toMatch(/корен/);
    expect(uk.verbs.map((v) => v.forms)).toEqual(en.verbs.map((v) => v.forms));
  });
  it('lists roots with their meaning in the language', async () => {
    const list = (l: string) => ask(`/api/roots?letter=${encodeURIComponent('ד')}&lang=${l}`) as Promise<RootListItem[]>;
    expect((await list('ro'))[0].meaning).toBe('a vorbi');
    expect((await list('uk'))[0].meaning).toBe('говорити');
  });
  it('searches meanings in the language, then in English', async () => {
    expect(await slugs('писати', 'uk')).toEqual(['1-lichtov']);
    expect(await slugs('scrie', 'ro')).toEqual(['1-lichtov']);
    for (const l of ['en', 'uk', 'ro']) expect(await slugs('write', l)).toEqual(['1-lichtov']);
    expect(((await ask('/api/search?q=write&lang=uk')) as SearchHit[])[0].translation).toBe('писати, пʼятнати');
  });
  it('finds a word of another language when the page has none, and says which language it is', async () => {
    const hits = async (q: string, l: string) => (await ask(`/api/search?q=${encodeURIComponent(q)}&lang=${l}`)) as SearchHit[];
    for (const [q, found, from] of [['писати', 'uk', ['en', 'ro']], ['scrie', 'ro', ['en', 'uk']], ['învăța', 'ro', ['en', 'uk']]] as const) {
      for (const l of from) expect((await hits(q, l)).map((h) => [h.slug, h.lang]), `${q} from ${l}`).toEqual([['1-lichtov', found]]);
      expect((await hits(q, found)).map((h) => [h.slug, h.lang]), `${q} at home`).toEqual([['1-lichtov', undefined]]);
    }
    // Meanings stay in the language asked for.
    expect((await hits('писати', 'ro'))[0].translation).toBe('a scrie, a învăța');
    expect(await hits('ґґґ', 'en')).toEqual([]);
    // English is found from every page too: after a Ukrainian word, an English one brings the page back.
    for (const l of ['uk', 'ro']) expect((await hits('write', l)).map((h) => [h.slug, h.lang]), `write from ${l}`).toEqual([['1-lichtov', 'en']]);
    expect((await hits('write', 'en')).map((h) => h.lang)).toEqual([undefined]);
  });
  it('finds a word however its apostrophe or diacritics are typed', async () => {
    for (const q of ["п'ятнати", 'п’ятнати', 'пʼятнати', 'ПʼЯТНАТИ']) expect(await slugs(q, 'uk'), q).toEqual(['1-lichtov']);
    for (const q of ['invata', 'învăța', 'învăţa', 'a învăța']) expect(await slugs(q, 'ro'), q).toEqual(['1-lichtov']);
  });
  it('answers in English, without an error, when the database is migrated but not synced', async () => {
    const get = async (path: string) => (await app.request(path, {}, unsynced)).json();
    const same = async (path: string) => {
      const strip = (v: any) => JSON.parse(JSON.stringify(v, (k, x) => (k === 'lang' || k === 'notes' || k === 'english' || k === 'activeEnglish' ? undefined : x)));
      expect(strip(await get(`${path}${path.includes('?') ? '&' : '?'}lang=ro`)), path).toEqual(strip(await get(path)));
    };
    await same(dvr);
    await same('/api/roots?letter=' + encodeURIComponent('ד'));
    await same('/api/search?q=speak');
  });
});
