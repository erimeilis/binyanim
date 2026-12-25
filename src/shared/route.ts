import { SLOTS } from '@/content/endings';
import { shapeById } from '@/content/shapes';
import { LETTERS, parseRootKey } from './hebrew';
import { splitLang, withLang, type Lang } from './lang';
import { BINYAN_IDS, type Binyan, type FormSlot, type VerbHit } from './types';

export interface RootRoute { name: 'root'; key: string; binyan: Binyan | null; slug: string | null; form: FormSlot | null }
export type Route =
  | { name: 'home' }
  | { name: 'roots'; letter: string | null }
  | { name: 'search'; q: string }
  | { name: 'mishkalim' }
  | { name: 'mishkal'; id: string }
  | RootRoute
  | { name: 'notFound' };

const NOT_FOUND: Route = { name: 'notFound' };

/** A root's own page, with no verb open on it. */
export const rootRoute = (key: string): RootRoute => ({ name: 'root', key, binyan: null, slug: null, form: null });
/** Where a found verb leads: its root's page with it open, and the form that matched. */
export const hitRoute = (hit: VerbHit): RootRoute => ({ name: 'root', key: hit.key, binyan: hit.binyan, slug: hit.slug, form: hit.matched.slot ?? null });

/** The parts of a path between its slashes, decoded; null when one is not valid percent-encoding. */
function segments(path: string): string[] | null {
  try {
    return path.split('/').filter((part) => part !== '').map(decodeURIComponent);
  } catch {
    return null;
  }
}

/**
 * The page an address shows, for the client and the Worker both; its language prefix is `splitLang`'s business and does
 * not change the route.
 */
export function parseRoute(pathname: string, search: string): Route {
  const parts = segments(splitLang(pathname).path);
  if (parts === null) return NOT_FOUND;
  if (parts.length === 0) return { name: 'home' };
  const [page, ...rest] = parts;
  const [id = ''] = rest;
  const query = new URLSearchParams(search);
  switch (`${page}/${rest.length}`) {
    case 'roots/0':
      return { name: 'roots', letter: null };
    case 'roots/1':
      return LETTERS.includes(id) ? { name: 'roots', letter: id } : NOT_FOUND;
    case 'search/0':
      return { name: 'search', q: query.get('q') ?? '' };
    case 'mishkalim/0':
      return { name: 'mishkalim' };
    case 'mishkalim/1':
      // A shape's address is its id as written, so one shape has one address.
      return shapeById(id) ? { name: 'mishkal', id } : NOT_FOUND;
    case 'r/1':
    case 'r/3':
      return parseRootRoute(rest, query.get('form'));
    default:
      return NOT_FOUND;
  }
}

/** `/r/<root>` or `/r/<root>/<binyan>/<verb>?form=<slot>`, from the parts after `r`. */
function parseRootRoute([root = '', binyan, slug = '']: string[], form: string | null): Route {
  // `ד־ב־ר`, pointed and non-NFC spellings give `דבר`; any other character is not a root.
  const key = parseRootKey(root);
  if (key === null) return NOT_FOUND;
  if (binyan === undefined) return rootRoute(key);
  const known = BINYAN_IDS.find((b) => b === binyan);
  return known ? { name: 'root', key, binyan: known, slug, form: SLOTS.find((s) => s === form) ?? null } : NOT_FOUND;
}

/** The address of a page in a language. */
export const hrefFor = (route: Route, lang: Lang = 'en'): string => withLang(lang, plainHref(route));

function plainHref(route: Route): string {
  switch (route.name) {
    case 'home':
      return '/';
    case 'roots':
      return route.letter ? `/roots/${encodeURIComponent(route.letter)}` : '/roots';
    case 'search':
      return `/search?q=${encodeURIComponent(route.q)}`;
    case 'mishkalim':
      return '/mishkalim';
    case 'mishkal':
      return `/mishkalim/${encodeURIComponent(route.id)}`;
    case 'root': {
      const base = `/r/${encodeURIComponent(route.key)}`;
      if (!route.binyan || !route.slug) return base;
      const verb = `${base}/${route.binyan}/${encodeURIComponent(route.slug)}`;
      return route.form ? `${verb}?form=${encodeURIComponent(route.form)}` : verb;
    }
    case 'notFound':
      return '/';
  }
}
