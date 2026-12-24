import { Hono, type Context } from 'hono';
import { shapeById } from '../../content/shapes';
import { TEXT } from '../../content/text';
import { parseRootKey } from '../shared/hebrew';
import { LANGS, parseLang, splitLang, withLang, type Lang } from '../shared/lang';
import { parseRoute, type Route } from '../shared/route';
import { getRoot, getShape, listRoots, rootStats, search, shapeCounts } from './queries';
import { injectRoot, localizeShell } from './shell';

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
 * The root key of `/api/root/<key>`, read by `parseRootKey`, the validator `parseRoute` uses too. null when any raw path
 * segment is not valid percent-encoding or when the key holds a character a root key may not contain.
 */
const apiKey = (c: Context<{ Bindings: Env }>): string | null => {
  try {
    return parseRootKey(new URL(c.req.url).pathname.split('/').map(decodeURIComponent)[3] ?? '');
  } catch {
    return null;
  }
};

/** The API's `lang` parameter: uk or ro; none, or anything else, is English. */
const apiLang = (c: Context<{ Bindings: Env }>): Lang => parseLang(c.req.query('lang'));

app.get('/api/health', (c) => c.json({ ok: true }));

app.get('/api/root/:key', async (c) => {
  const key = apiKey(c);
  if (!key) return c.json({ error: 'not found' }, 404);
  const root = await getRoot(c.env.DB, key, apiLang(c));
  return root ? c.json(root) : c.json({ error: 'not found' }, 404);
});

app.get('/api/roots', async (c) => {
  const letter = (c.req.query('letter') ?? '').trim();
  if (letter === '') return c.json({ error: 'letter required' }, 400);
  return c.json(await listRoots(c.env.DB, letter, apiLang(c)));
});

app.get('/api/roots/stats', async (c) => c.json(await rootStats(c.env.DB)));

app.get('/api/mishkalim', async (c) => c.json(await shapeCounts(c.env.DB)));

app.get('/api/mishkal/:id', async (c) => {
  const shape = await getShape(c.env.DB, c.req.param('id'), apiLang(c));
  return shape ? c.json(shape) : c.json({ error: 'not found' }, 404);
});

app.get('/api/search', async (c) => c.json(await search(c.env.DB, c.req.query('q') ?? '', apiLang(c))));

/** The built index.html; null when the assets cannot give it. */
async function fetchShell(c: Context<{ Bindings: Env }>): Promise<string | null> {
  try {
    const res = await c.env.ASSETS.fetch(new Request(new URL('/', c.req.url)));
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}
const noShell = (c: Context) => c.text('shell unavailable', 502, { 'cache-control': 'no-store' });
const htmlPage = (c: Context, body: string, status: 200 | 404 | 503) =>
  c.body(body, status, {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': status === 200 ? 'public, max-age=300' : 'no-store',
  });

const rootPage = async (c: Context<{ Bindings: Env }>) => {
  const url = new URL(c.req.url);
  const { lang } = splitLang(url.pathname);
  const built = await fetchShell(c);
  if (built === null) return noShell(c);
  const shell = localizeShell(built, lang, TEXT[lang].title.rootNotFound);
  const html = (body: string, status: 200 | 404 | 503) => htmlPage(c, body, status);
  const route = parseRoute(url.pathname, url.search);
  if (route.name !== 'root') return html(localizeShell(built, lang, TEXT[lang].title.notFound), 404);
  let root: Awaited<ReturnType<typeof getRoot>>;
  try {
    root = await getRoot(c.env.DB, route.key, lang);
  } catch (err) {
    // The plain shell: the client then asks /api/root, gets the 503 and shows its "Could not load this root" state.
    console.error(err);
    return html(localizeShell(built, lang, 'Binyanimator'), 503);
  }
  if (!root) return html(shell, 404);
  // The root page is the canonical address of every verb and form opened on it, so og:url and the hreflang links (which
  // must name canonical addresses) leave the verb and form out.
  const path = `/r/${encodeURIComponent(root.key)}`;
  const alternates = Object.fromEntries(LANGS.map((l) => [l, url.origin + withLang(l, path)])) as Record<Lang, string>;
  return html(injectRoot(built, root, alternates[lang], lang, alternates), 200);
};

/** The title the client gives a page without root data, for readers that run no scripts. */
function pageTitle(route: Route, lang: Lang): string {
  const { title } = TEXT[lang];
  switch (route.name) {
    case 'home':
      return title.home;
    case 'search':
      return title.search(route.q);
    case 'roots':
      return route.letter ? title.rootsLetter(route.letter) : title.roots;
    case 'mishkalim':
      return title.mishkalim;
    case 'mishkal':
      return title.mishkal(shapeById(route.id)?.template ?? route.id);
    default:
      return title.notFound;
  }
}

/** Any other page under a language prefix: the shell with that language, title and description; the client does the rest. No such page: a 404. */
const languagePage = async (c: Context<{ Bindings: Env }>) => {
  const url = new URL(c.req.url);
  const { lang } = splitLang(url.pathname);
  const route = parseRoute(url.pathname, url.search);
  const shell = await fetchShell(c);
  if (shell === null) return noShell(c);
  return htmlPage(c, localizeShell(shell, lang, pageTitle(route, lang)), route.name === 'notFound' ? 404 : 200);
};

app.get('/r/:key', rootPage);
app.get('/r/:key/*', rootPage);
for (const prefix of ['/uk', '/ro']) {
  app.get(`${prefix}/r/:key`, rootPage);
  app.get(`${prefix}/r/:key/*`, rootPage);
  app.get(prefix, languagePage);
  app.get(`${prefix}/*`, languagePage);
}

export default app;
