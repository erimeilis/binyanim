import { useCallback, useEffect, useRef, useState } from 'react';
import { isOtherLang, splitLang, withLang, type Lang } from '@/src/shared/lang';
import { storedLang, storeLang } from './langChoice';
import { hrefFor, parseRoute, type Route } from '@/src/shared/route';

export { hrefFor, parseRoute, type Route };

/** How navigate changes history: `replace` swaps the current entry; `scroll: false` keeps the scroll position; `lang` opens the page in another language; `reveal` asks the root page to bring the match into view. */
export interface NavigateOptions {
  replace?: boolean;
  scroll?: boolean;
  lang?: Lang;
  reveal?: boolean;
}
export type Navigate = (r: Route, opts?: NavigateOptions) => void;

/**
 * The canonical href of a root URL whose path spells the root another way (e.g. `/r/ד־ב־ר`), with the original query
 * string kept as is (a campaign tag, `form`, …); null when the path is already canonical.
 */
export function canonicalRootHref(pathname: string, search: string): string | null {
  const route = parseRoute(pathname, search);
  if (route.name !== 'root') return null;
  const path = hrefFor({ ...route, form: null }, splitLang(pathname).lang);
  return path === pathname ? null : path + search;
}

/**
 * Should a popstate scroll to the top? Not when only the fragment changed (a tap on a `#note-N` link, or Back from
 * one): the path and query are the same page, and the browser places the fragment itself.
 */
export function popScrollsToTop(previous: string, pathname: string, search: string): boolean {
  return previous !== pathname + search;
}

/**
 * Which page a route shows, ignoring in-page state: one root is one page whatever verb or form is open on it.
 * The header search is keyed by it, so it keeps its draft within a page and drops a stale search on leaving it.
 */
export function pageKey(route: Route): string {
  if (route.name === 'root') return `/r/${route.key}`;
  // hrefFor sends a not-found page to '/', which is home: it needs a key of its own.
  if (route.name === 'notFound') return '#not-found';
  return hrefFor(route);
}

/**
 * Where a page load of the English home page goes instead: to the remembered language's home, or null to stay.
 * Every other address keeps the language it names.
 */
export function startHref(pathname: string, search: string, stored: string | null): string | null {
  return pathname === '/' && isOtherLang(stored) ? withLang(stored, '/' + search) : null;
}

/** Apply `startHref` to the page being loaded; called once, before the first render. */
export function startLanguage(): void {
  const { pathname, search, hash } = window.location;
  const href = startHref(pathname, search, storedLang());
  if (href === null) return;
  window.history.replaceState(null, '', href + hash);
}

/**
 * A path in another language. `/uk/ro` is no page, and without its prefix it would be Romanian home, not an English
 * address: English takes it to home.
 */
export function switchPath(pathname: string, to: Lang): string {
  const { path } = splitLang(pathname);
  return to === 'en' && splitLang(path).lang !== 'en' ? '/' : withLang(to, path);
}

const currentLang = (): Lang => splitLang(window.location.pathname).lang;
const current = (): Route => parseRoute(window.location.pathname, window.location.search);
const currentPath = (): string => window.location.pathname + window.location.search;

/**
 * A search asks the root page to bring its match into view: the opened form, or the verb when no form matched. Each
 * navigation that asks makes a new one; any later one (a tap, Back, a language switch) ends it.
 */
export type Reveal = Readonly<Record<never, never>>;

export interface Routing {
  route: Route;
  lang: Lang;
  reveal: Reveal | null;
  navigate: Navigate;
  /** Show the same page in another language: same history entry, query, fragment and scroll position. */
  switchLang: (lang: Lang) => void;
}

export function useRoute(): Routing {
  const [{ route, lang, reveal }, setShown] = useState<Pick<Routing, 'route' | 'lang' | 'reveal'>>(() => ({ route: current(), lang: currentLang(), reveal: null }));
  // Path + query of the page on screen, to tell a fragment-only popstate from a page change.
  const shown = useRef(currentPath());
  useEffect(() => {
    // A root URL spelled another way (`/r/ד־ב־ר`, not NFC) shows its canonical URL.
    const canonical = canonicalRootHref(window.location.pathname, window.location.search);
    if (canonical !== null) window.history.replaceState(null, '', canonical + window.location.hash);
    shown.current = currentPath();
    const onPop = () => {
      const scroll = popScrollsToTop(shown.current, window.location.pathname, window.location.search);
      shown.current = currentPath();
      if (!scroll) return;
      setShown({ route: current(), lang: currentLang(), reveal: null });
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const navigate = useCallback<Navigate>((r, opts = {}) => {
    // The address bar names the language on screen, so a navigation started before a switch still lands in the new one.
    const to = opts.lang ?? currentLang();
    const href = hrefFor(r, to);
    const same = href === currentPath();
    if (same || opts.replace) window.history.replaceState(null, '', href);
    else window.history.pushState(null, '', href);
    shown.current = currentPath();
    setShown({ route: r, lang: to, reveal: opts.reveal ? {} : null });
    if (opts.scroll !== false) window.scrollTo(0, 0);
  }, []);
  const switchLang = useCallback((to: Lang) => {
    storeLang(to);
    const { pathname, search, hash } = window.location;
    window.history.replaceState(null, '', switchPath(pathname, to) + search + hash);
    shown.current = currentPath();
    setShown({ route: current(), lang: to, reveal: null });
  }, []);
  return { route, lang, reveal, navigate, switchLang };
}
