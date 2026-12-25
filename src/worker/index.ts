import { Hono, type Context } from 'hono';
import { shapeById } from '@/content/shapes';
import { TEXT } from '@/content/text';
import { parseRootKey } from '@/src/shared/hebrew';
import { LANGS, OTHER_LANGS, parseLang, splitLang, type Lang } from '@/src/shared/lang';
import { hrefFor, parseRoute, rootRoute, type Route } from '@/src/shared/route';
import { getRoot, getShape, listRoots, rootStats, shapeCounts } from './queries';
import { search } from './search';
import { injectRoot, localizeShell } from './shell';
import { isVerbHit, type RootView } from '@/src/shared/types';

export type Env = { DB: D1Database; ASSETS: Fetcher };

type SiteContext = Context<{ Bindings: Env }>;
/** An answer no cache keeps. */
const NO_STORE = { 'cache-control': 'no-store' };

const app = new Hono<{ Bindings: Env }>();

/** A failing D1 (or any other error) under /api: a JSON 503 that no cache keeps. */
app.onError((err, c) => {
  console.error(err);
  return c.req.path.startsWith('/api/') ? c.json({ error: 'unavailable' }, 503, NO_STORE) : c.text('Internal Server Error', 500, NO_STORE);
});

/** The API's `lang` parameter: uk or ro; none, or anything else, is English. */
const apiLang = (c: SiteContext): Lang => parseLang(c.req.query('lang'));

const notFound = (c: Context) => c.json({ error: 'not found' }, 404);

app.get('/api/health', (c) => c.json({ ok: true }));

app.get('/api/root/:key', async (c) => {
  const key = parseRootKey(c.req.param('key'));
  if (!key) return notFound(c);
  const root = await getRoot(c.env.DB, key, apiLang(c));
  return root ? c.json(root) : notFound(c);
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
  return shape ? c.json(shape) : notFound(c);
});

app.get('/api/search', async (c) => {
  const hits = await search(c.env.DB, c.req.query('q') ?? '', apiLang(c));
  // A tab opened before the search knew other words than verbs does not ask for them, and could not show them.
  return c.json(c.req.query('words') === '1' ? hits : hits.filter(isVerbHit));
});

/** The built index.html; null when the assets cannot give it. */
async function fetchShell(c: SiteContext): Promise<string | null> {
  try {
    const res = await c.env.ASSETS.fetch(new Request(new URL('/', c.req.url)));
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}
type PageStatus = 200 | 404 | 503;
/** A page: the HTML, and how it went. */
type Page = [html: string, status: PageStatus];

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

/** A root's page: the shell with the root's data and preview tags in it. */
async function rootPage(db: D1Database, shell: string, key: string, origin: string, lang: Lang): Promise<Page> {
  let root: RootView | null;
  try {
    root = await getRoot(db, key, lang);
  } catch (err) {
    // The plain shell: the client then asks /api/root, gets the 503 and shows its "Could not load this root" state.
    console.error(err);
    return [localizeShell(shell, lang, 'Binyanimator'), 503];
  }
  if (!root) return [localizeShell(shell, lang, TEXT[lang].title.rootNotFound), 404];
  // The root page is the canonical address of every verb and form opened on it, so og:url and the hreflang links (which
  // must name canonical addresses) leave the verb and form out.
  const page = rootRoute(root.key);
  const addresses = Object.fromEntries(LANGS.map((l) => [l, origin + hrefFor(page, l)])) as Record<Lang, string>;
  return [injectRoot(shell, root, lang, addresses), 200];
}

/** A page the client draws by itself: the shell with its language, title and description. No such page: a 404. */
const plainPage = (shell: string, route: Route, lang: Lang): Page =>
  [localizeShell(shell, lang, pageTitle(route, lang)), route.name === 'notFound' ? 404 : 200];

async function sitePage(c: SiteContext) {
  const shell = await fetchShell(c);
  if (shell === null) return c.text('shell unavailable', 502, NO_STORE);
  const { origin, pathname, search: query } = new URL(c.req.url);
  const { lang } = splitLang(pathname);
  const route = parseRoute(pathname, query);
  const [html, status] = route.name === 'root' ? await rootPage(c.env.DB, shell, route.key, origin, lang) : plainPage(shell, route, lang);
  return c.html(html, status, status === 200 ? { 'cache-control': 'public, max-age=300' } : NO_STORE);
}

// Every other page in English is index.html as built, which the assets serve without the Worker.
app.get('/r/:key/*', sitePage);
for (const lang of OTHER_LANGS) app.get(`/${lang}/*`, sitePage);

export default app;
