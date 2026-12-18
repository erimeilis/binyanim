import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildRows, type PealimEntry } from '../../scripts/sync/build-rows';
import { emitDataSql, emitSwapSql } from '../../scripts/sync/emit-sql';
import { parsePealimPage } from '../../scripts/sync/pealim-page';
import type { RootListItem, RootView, SearchHit } from '../../src/shared/types';
import app from '../../src/worker/index';
import { d1 } from '../helpers/d1';

const entries: PealimEntry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));
const pages = new Map(entries.map((e) => [e.slug, parsePealimPage(readFileSync(`test/fixtures/${e.slug}.html`, 'utf8'))]));
const result = buildRows(entries, pages);

let env: { DB: D1Database; ASSETS: Fetcher };

beforeAll(() => {
  const db = new Database(':memory:');
  db.exec(readFileSync('migrations/0001_init.sql', 'utf8'));
  for (const f of emitDataSql(result, 1, 500)) db.exec(f);
  db.exec(emitSwapSql(1));
  const nfc = (s: string) => s.normalize('NFC');
  const addRoot = (root: string, key: string, id: number, slug: string) => {
    db.prepare('INSERT INTO roots VALUES (1, ?, ?, ?, ?, ?, ?, 1)').run(nfc(key), nfc(root), 'שבר', 'ש', '[]', '[]');
    db.prepare("INSERT INTO verbs VALUES (1, ?, ?, 'paal', 'active', ?, NULL, 'x', 'x', NULL, ' ', 'https://example.test')").run(id, nfc(key), slug);
  };
  addRoot('שׁ־ב־ר', 'שׁבר', 9001, 'shin-break');
  addRoot('שׂ־ב־ר', 'שׂבר', 9002, 'sin-break');
  db.prepare("INSERT INTO roots VALUES (1, 'קקק', 'ק־ק־ק', 'קקק', 'ק', '[]', '[]', 60)").run();
  for (let i = 0; i < 60; i++) {
    db.prepare("INSERT INTO verbs VALUES (1, ?, 'קקק', 'paal', 'active', ?, NULL, 'קקק', ?, 'cap', ' cap ', 'https://example.test')").run(9100 + i, `cap-${i}`, `קקק${i}`.replace(/\d/g, 'ק'));
  }
  env = { DB: d1(db), ASSETS: {} as any };
});

const raw = (path: string) => app.request(path, {}, env);
const get = async (path: string) => (await raw(path)).json() as any;
const search = async (q: string): Promise<SearchHit[]> => get('/api/search?q=' + encodeURIComponent(q));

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

describe('GET /api/roots', () => {
  it('lists roots by first letter', async () => {
    const list = (await get('/api/roots?letter=' + encodeURIComponent('ד'))) as RootListItem[];
    expect(list[0]).toMatchObject({ key: 'דבר', binyanCount: 4 });
  });
  it('requires a letter', async () => {
    const res = await raw('/api/roots');
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'letter required' });
  });
});
