import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { buildRows, type PealimEntry } from '../../scripts/sync/build-rows';
import { emitDataSql, emitSwapSql } from '../../scripts/sync/emit-sql';
import { parsePealimPage } from '../../scripts/sync/pealim-page';
import type { RootView } from '../../src/shared/types';
import app from '../../src/worker/index';
import { injectRoot } from '../../src/worker/shell';
import { d1 } from '../helpers/d1';
import { PASSIVE_TRANSLATIONS } from '../../content/passive-translations';
import { THEME_COLOR } from '../../src/client/theme';
import { migrate } from '../helpers/migrate';

const shell =
  '<html><head><title>Binyanimator</title></head><body><div id="root"></div><script type="module" src="/a.js"></script></body></html>';

const entries: PealimEntry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));
const pages = new Map(entries.map((e) => [e.slug, parsePealimPage(readFileSync(`test/fixtures/${e.slug}.html`, 'utf8'))]));
const result = buildRows(entries, pages);

let env: { DB: D1Database; ASSETS: Fetcher };
let dvr: RootView;

const assets = (res: () => Response | Promise<Response>) => ({ fetch: async () => res() }) as unknown as Fetcher;
const okShell = () => new Response(shell, { headers: { 'content-type': 'text/html' } });

beforeAll(async () => {
  const db = new Database(':memory:');
  migrate(db);
  for (const f of emitDataSql(result, 1, 500)) db.exec(f);
  db.exec(emitSwapSql(1));
  env = { DB: d1(db), ASSETS: assets(okShell) };
  const res = await app.request('/api/root/' + encodeURIComponent('דבר'), {}, env);
  dvr = (await res.json()) as RootView;
});

describe('injectRoot', () => {
  it('keeps the theme bootstrap and icons in the head and injects root data before the app module', () => {
    const template = readFileSync('index.html', 'utf8');
    const html = injectRoot(template, dvr, 'https://x/r/דבר');
    const head = html.slice(0, html.indexOf('</head>'));
    expect(head).toContain("localStorage.getItem('theme')");
    expect(head).toMatch(/<link rel="icon"[^>]*href="\/favicon\.svg"/);
    expect(head).toMatch(/<link rel="icon"[^>]*sizes="32x32"[^>]*href="\/favicon-32\.png"/);
    expect(head).toMatch(/<link rel="apple-touch-icon"[^>]*sizes="180x180"[^>]*href="\/apple-touch-icon\.png"/);
    // One theme-color tag, set before paint from the resolved theme (not from the OS alone).
    expect(head.match(/<meta name="theme-color"/g)).toHaveLength(1);
    expect(head).toContain(`setAttribute('content', dark ? '${THEME_COLOR.dark}' : '${THEME_COLOR.light}')`);
    expect(head).toContain('property="og:title"');
    const body = html.slice(html.indexOf('<body'));
    expect(body).toMatch(/<script>window\.__ROOT__=.*?<\/script>\s*<script type="module"/s);
  });

  it('sets title, preview tags and inlines the data before the first body script', () => {
    const html = injectRoot(shell, dvr, 'https://x/r/דבר');
    expect(html).toContain('<title>ד־ב־ר — one root, seven binyanim · Binyanimator</title>');
    expect(html).toContain('property="og:description"');
    expect(html).toContain('property="og:title"');
    expect(html).toContain('property="og:url" content="https://x/r/דבר"');
    expect(html).toContain('property="og:type" content="website"');
    expect(html).toContain('name="description"');
    expect(html.indexOf('window.__ROOT__')).toBeLessThan(html.indexOf('src="/a.js"'));
    expect(html.indexOf('og:title')).toBeLessThan(html.indexOf('</head>'));
    const json = /window\.__ROOT__=(.*?)<\/script>/s.exec(html)![1];
    expect(JSON.parse(json).key).toBe(dvr.key);
  });
  it('describes each verb with binyan name and translation, passive verbs too', () => {
    const html = injectRoot(shell, dvr, 'u');
    const desc = /name="description" content="([^"]*)"/.exec(html)![1];
    expect(desc).toContain('(Pi&#39;el)');
    expect(desc).toContain(`(Pu&#39;al) ${PASSIVE_TRANSLATIONS['2-ledaber'].replace(/'/g, '&#39;')}`);
    expect(desc).not.toContain('passive of');
  });
  it('gives an active verb without a translation no passive-of text', () => {
    const bare = { ...dvr, verbs: dvr.verbs.map((v) => (v.voice === 'active' ? { ...v, translation: '' } : v)) };
    const desc = /name="description" content="([^"]*)"/.exec(injectRoot(shell, bare, 'u'))![1];
    expect(desc).not.toContain('passive of');
    expect(desc).not.toContain('null');
  });
  it('falls back to passive-of for a passive verb without a translation', () => {
    const bare = { ...dvr, verbs: dvr.verbs.map((v) => (v.voice === 'passive' ? { ...v, translation: null } : v)) };
    const desc = /name="description" content="([^"]*)"/.exec(injectRoot(shell, bare, 'u'))![1];
    expect(desc).toContain('passive of');
  });
  it('escapes attribute values and script content', () => {
    const evil = { ...dvr, verbs: [{ ...dvr.verbs[0], translation: '</script><script>alert(1)</script> "x"' }] };
    const html = injectRoot(shell, evil, 'u"><b>');
    expect(html).not.toContain('</script><script>alert(1)');
    expect(html).not.toContain('u"><b>');
    expect(html).toContain('&quot;x&quot;');
    const json = /window\.__ROOT__=(.*?)<\/script>/s.exec(html)![1];
    expect(json).not.toContain('<');
    expect(JSON.parse(json).verbs[0].translation).toBe('</script><script>alert(1)</script> "x"');
  });
  it('escapes U+2028/U+2029 in the JSON', () => {
    const odd = { ...dvr, verbs: [{ ...dvr.verbs[0], translation: 'a b c' }] };
    const html = injectRoot(shell, odd, 'u');
    expect(html).not.toContain(' ');
    expect(html).not.toContain(' ');
  });
  it('cuts the description at 300 characters without splitting a surrogate pair or an entity', () => {
    const verb = { ...dvr.verbs[0], translation: '😀'.repeat(400) };
    const html = injectRoot(shell, { ...dvr, verbs: [verb] }, 'u');
    const desc = /name="description" content="([^"]*)"/.exec(html)![1];
    expect(desc).not.toMatch(/[\uD800-\uDBFF]$/);
    expect(Array.from(desc.replace(/&#39;/g, "'")).length).toBeLessThanOrEqual(300);
    const quotes = { ...dvr, verbs: [{ ...dvr.verbs[0], lemma: '', translation: '"'.repeat(400) }] };
    const d2 = /name="description" content="([^"]*)"/.exec(injectRoot(shell, quotes, 'u'))![1];
    expect(d2).toMatch(/(&quot;)+$/);
    expect(d2.replace(/&quot;|&#39;/g, '')).not.toMatch(/&/);
  });
  it('inserts before </body> when the shell has no script', () => {
    const html = injectRoot('<html><head></head><body><p>x</p></body></html>', dvr, 'u');
    expect(html.indexOf('window.__ROOT__')).toBeLessThan(html.indexOf('</body>'));
  });
  it('leaves the shell unchanged for a null root', () => {
    expect(injectRoot(shell, null, 'u')).toBe(shell);
  });
});

describe('GET /r/*', () => {
  const key = encodeURIComponent('דבר');
  it('serves the shell with the root inlined', async () => {
    const res = await app.request('/r/' + key, {}, env);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('text/html; charset=utf-8');
    expect(res.headers.get('cache-control')).toBe('public, max-age=300');
    const html = await res.text();
    expect(html).toContain('window.__ROOT__');
    expect(html).toContain(`property="og:url" content="http://localhost/r/${key}"`);
  });
  it('uses a canonical og:url without query or extra segments', async () => {
    const res = await app.request(`/r/${key}/piel/2-ledaber?x=1`, {}, env);
    expect(await res.text()).toContain(`property="og:url" content="http://localhost/r/${key}"`);
  });
  it('accepts extra segments', async () => {
    const res = await app.request(`/r/${key}/piel/2-ledaber`, {}, env);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('window.__ROOT__');
  });
  it('404s with the plain shell on an unknown root', async () => {
    const res = await app.request('/r/xyz', {}, env);
    expect(res.status).toBe(404);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.text()).toBe(shell);
  });
  it('404s with the plain shell on malformed percent-encoding', async () => {
    const res = await app.request('/r/%E0%A4%A', {}, env);
    expect(res.status).toBe(404);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.text()).toBe(shell);
  });
  it('404s with the plain shell on a malformed escape in any segment after a valid key, as the client does', async () => {
    for (const path of [`/r/${key}%E0`, `/r/${key}%ZZ`, `/r/${key}/piel/2-ledaber%E0`]) {
      const res = await app.request(path, {}, env);
      expect(res.status, path).toBe(404);
      expect(res.headers.get('cache-control')).toBe('no-store');
      expect(await res.text()).toBe(shell);
    }
  });
  it('404s with the plain shell on a key with a character a root may not hold (spaces included)', async () => {
    for (const k of ['abcדבר123', 'דבר!', 'ד ב ר']) {
      for (const path of ['/r/' + encodeURIComponent(k), '/r/' + encodeURIComponent(k) + '/piel/2-ledaber']) {
        const res = await app.request(path, {}, env);
        expect(res.status, path).toBe(404);
        expect(res.headers.get('cache-control')).toBe('no-store');
        expect(await res.text()).toBe(shell);
      }
    }
  });
  it('serves a root URL written the Pealim way or not NFC, with the canonical og:url', async () => {
    // The last one is pointed in Pealim's order (letter + dagesh + vowel), which is not NFC.
    for (const k of ['ד־ב־ר', 'דִּבֵּר', '\u05D3\u05BC\u05B4\u05D1\u05BC\u05B5\u05E8']) {
      const res = await app.request('/r/' + encodeURIComponent(k), {}, env);
      expect(res.status, k).toBe(200);
      const html = await res.text();
      expect(JSON.parse(/window\.__ROOT__=(.*?)<\/script>/s.exec(html)![1]).key).toBe('דבר');
      expect(html).toContain(`property="og:url" content="http://localhost/r/${key}"`);
    }
  });
  it('503s with the plain shell, uncached, when D1 fails', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = {
      ...env,
      DB: {
        prepare: () => { throw new Error('D1_ERROR: database unavailable'); },
        batch: async () => { throw new Error('D1_ERROR: database unavailable'); },
      } as unknown as D1Database,
    };
    for (const path of ['/r/' + key, `/r/${key}/piel/2-ledaber`]) {
      const res = await app.request(path, {}, broken);
      expect(res.status, path).toBe(503);
      expect(res.headers.get('cache-control')).toBe('no-store');
      expect(res.headers.get('content-type')).toBe('text/html; charset=utf-8');
      expect(await res.text()).toBe(shell);
    }
    errors.mockRestore();
  });
  it('502s when the shell is unavailable', async () => {
    const bad = { ...env, ASSETS: assets(() => new Response('no', { status: 500 })) };
    const res = await app.request('/r/' + key, {}, bad);
    expect(res.status).toBe(502);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.text()).toBe('shell unavailable');
    const boom = { ...env, ASSETS: assets(() => { throw new Error('x'); }) };
    expect((await app.request('/r/' + key, {}, boom)).status).toBe(502);
  });
});
