import { Hono, type Context } from 'hono';
import { getRoot, listRoots, search } from './queries';
import { injectRoot } from './shell';

export type Env = { DB: D1Database; ASSETS: Fetcher };

const app = new Hono<{ Bindings: Env }>();

app.get('/api/health', (c) => c.json({ ok: true }));

app.get('/api/root/:key', async (c) => {
  let key: string;
  try {
    key = c.req.param('key').normalize('NFC');
  } catch {
    return c.json({ error: 'not found' }, 404);
  }
  const root = await getRoot(c.env.DB, key);
  return root ? c.json(root) : c.json({ error: 'not found' }, 404);
});

app.get('/api/roots', async (c) => {
  const letter = (c.req.query('letter') ?? '').trim();
  if (letter === '') return c.json({ error: 'letter required' }, 400);
  return c.json(await listRoots(c.env.DB, letter));
});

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
  const html = (body: string, status: 200 | 404) =>
    c.body(body, status, {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': status === 200 ? 'public, max-age=300' : 'no-store',
    });
  let key: string;
  try {
    key = c.req.param('key')!.normalize('NFC');
  } catch {
    return html(shell, 404);
  }
  const root = await getRoot(c.env.DB, key);
  return root ? html(injectRoot(shell, root, `${new URL(c.req.url).origin}/r/${encodeURIComponent(root.key)}`), 200) : html(shell, 404);
};

app.get('/r/:key', rootPage);
app.get('/r/:key/*', rootPage);

export default app;
