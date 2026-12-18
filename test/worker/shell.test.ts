import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildRows, type PealimEntry } from '../../scripts/sync/build-rows';
import { emitDataSql, emitSwapSql } from '../../scripts/sync/emit-sql';
import { parsePealimPage } from '../../scripts/sync/pealim-page';
import type { RootView } from '../../src/shared/types';
import app from '../../src/worker/index';
import { injectRoot } from '../../src/worker/shell';
import { d1 } from '../helpers/d1';

const shell =
  '<html><head><title>Binyanim</title></head><body><div id="root"></div><script type="module" src="/a.js"></script></body></html>';

const entries: PealimEntry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));
const pages = new Map(entries.map((e) => [e.slug, parsePealimPage(readFileSync(`test/fixtures/${e.slug}.html`, 'utf8'))]));
const result = buildRows(entries, pages);

let env: { DB: D1Database; ASSETS: Fetcher };
let dvr: RootView;

const assets = (res: () => Response | Promise<Response>) => ({ fetch: async () => res() }) as unknown as Fetcher;
const okShell = () => new Response(shell, { headers: { 'content-type': 'text/html' } });

beforeAll(async () => {
  const db = new Database(':memory:');
  db.exec(readFileSync('migrations/0001_init.sql', 'utf8'));
  for (const f of emitDataSql(result, 1, 500)) db.exec(f);
  db.exec(emitSwapSql(1));
  env = { DB: d1(db), ASSETS: assets(okShell) };
  const res = await app.request('/api/root/' + encodeURIComponent('דבר'), {}, env);
  dvr = (await res.json()) as RootView;
});

describe('injectRoot', () => {
  it('sets title, preview tags and inlines the data before the first body script', () => {
    const html = injectRoot(shell, dvr, 'https://x/r/דבר');
    expect(html).toContain('<title>ד־ב־ר — one root, seven binyanim · Binyanim</title>');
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
  it('describes each verb with binyan name and translation or passive-of', () => {
    const html = injectRoot(shell, dvr, 'u');
    const desc = /name="description" content="([^"]*)"/.exec(html)![1];
    expect(desc).toContain('(Pi&#39;el)');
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
