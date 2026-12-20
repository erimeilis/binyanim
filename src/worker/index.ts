import { Hono, type Context } from 'hono';
import { parseRootKey } from '../shared/hebrew';
import { getRoot, listRoots, rootStats, search } from './queries';
import { injectRoot } from './shell';

export type Env = { DB: D1Database; ASSETS: Fetcher };

const app = new Hono<{ Bindings: Env }>();

/** A failing D1 (or any other error) under /api: a JSON 503 that no cache keeps. */
app.onError((err, c) => {
  console.error(err);
  if (new URL(c.req.url).pathname.startsWith('/api/')) {
    return c.json({ error: 'unavailable' }, 503, { 'cache-control': 'no-store' });
  }
  return c.text('Internal Server Error', 500, { 'cache-control': 'no-store' });
});

/**
 * The root key of the URL segment at `index` (`/r/<key>` → 2, `/api/root/<key>` → 3), read by `parseRootKey`, the
 * validator the client's `parseRoute` uses too. null when any raw path segment is not valid percent-encoding (the
 * client decodes every segment with `decodeURIComponent` and shows such a URL as "Page not found") or when the key
 * holds a character a root key may not contain.
 */
const keyParam = (c: Context<{ Bindings: Env }>, index: number): string | null => {
  try {
    const segments = new URL(c.req.url).pathname.split('/').map(decodeURIComponent);
    return parseRootKey(segments[index] ?? '');
  } catch {
    return null;
  }
};

app.get('/api/health', (c) => c.json({ ok: true }));

app.get('/api/root/:key', async (c) => {
  const key = keyParam(c, 3);
  if (!key) return c.json({ error: 'not found' }, 404);
  const root = await getRoot(c.env.DB, key);
  return root ? c.json(root) : c.json({ error: 'not found' }, 404);
});

app.get('/api/roots', async (c) => {
  const letter = (c.req.query('letter') ?? '').trim();
  if (letter === '') return c.json({ error: 'letter required' }, 400);
  return c.json(await listRoots(c.env.DB, letter));
});

app.get('/api/roots/stats', async (c) => c.json(await rootStats(c.env.DB)));

app.get('/api/search', async (c) => c.json(await search(c.env.DB, c.req.query('q') ?? '')));

const rootPage = async (c: Context<{ Bindings: Env }>) => {
  let shell: string;
  try {
    const res = await c.env.ASSETS.fetch(new Request(new URL('/', c.req.url)));
    if (!res.ok) return c.text('shell unavailable', 502, { 'cache-control': 'no-store' });
    shell = await res.text();
  } catch {
    return c.text('shell unavailable', 502, { 'cache-control': 'no-store' });
  }
  const html = (body: string, status: 200 | 404 | 503) =>
    c.body(body, status, {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': status === 200 ? 'public, max-age=300' : 'no-store',
    });
  const key = keyParam(c, 2);
  if (!key) return html(shell, 404);
  let root: Awaited<ReturnType<typeof getRoot>>;
  try {
    root = await getRoot(c.env.DB, key);
  } catch (err) {
    // The plain shell: the client then asks /api/root, gets the 503 and shows its "Could not load this root" state.
    console.error(err);
    return html(shell, 503);
  }
  return root ? html(injectRoot(shell, root, `${new URL(c.req.url).origin}/r/${encodeURIComponent(root.key)}`), 200) : html(shell, 404);
};

app.get('/r/:key', rootPage);
app.get('/r/:key/*', rootPage);

export default app;
