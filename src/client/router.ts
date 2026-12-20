import { useCallback, useEffect, useRef, useState } from 'react';
import { SLOTS } from '../../content/endings';
import { parseRootKey } from '../shared/hebrew';
import type { Binyan, FormSlot } from '../shared/types';

export type Route =
  | { name: 'home' }
  | { name: 'roots'; letter: string | null }
  | { name: 'search'; q: string }
  | { name: 'root'; key: string; binyan: Binyan | null; slug: string | null; form: FormSlot | null }
  | { name: 'notFound' };

/** How navigate changes history: `replace` swaps the current entry; `scroll: false` keeps the scroll position. */
export interface NavigateOptions {
  replace?: boolean;
  scroll?: boolean;
}
export type Navigate = (r: Route, opts?: NavigateOptions) => void;

/** The 22 regular letters, aleph to tav (final forms are not listed). */
export const LETTERS = [...'אבגדהוזחטיכלמנסעפצקרשת'];

const BINYAN_IDS: readonly string[] = ['paal', 'nifal', 'piel', 'pual', 'hifil', 'hufal', 'hitpael'];

function decode(part: string): string | null {
  try {
    return decodeURIComponent(part);
  } catch {
    return null;
  }
}

export function parseRoute(pathname: string, search: string): Route {
  const parts = pathname.split('/').filter((p) => p !== '');
  const dec = parts.map(decode);
  if (dec.some((p) => p === null)) return { name: 'notFound' };
  const seg = dec as string[];
  if (seg.length === 0) return { name: 'home' };
  if (seg[0] === 'roots' && seg.length <= 2) {
    if (seg.length === 2 && !LETTERS.includes(seg[1])) return { name: 'notFound' };
    return { name: 'roots', letter: seg[1] ?? null };
  }
  if (seg[0] === 'search' && seg.length === 1) {
    return { name: 'search', q: new URLSearchParams(search).get('q') ?? '' };
  }
  if (seg[0] === 'r' && (seg.length === 2 || seg.length === 4)) {
    // The Worker's validator: `ד־ב־ר`, pointed and non-NFC spellings give `דבר`; any other character is not a root.
    const key = parseRootKey(seg[1]);
    if (key === null) return { name: 'notFound' };
    if (seg.length === 2) return { name: 'root', key, binyan: null, slug: null, form: null };
    if (BINYAN_IDS.includes(seg[2])) {
      const form = new URLSearchParams(search).get('form');
      const slot = SLOTS.find((s) => s === form) ?? null;
      return { name: 'root', key, binyan: seg[2] as Binyan, slug: seg[3], form: slot };
    }
  }
  return { name: 'notFound' };
}

/**
 * The canonical href of a root URL whose path spells the root another way (e.g. `/r/ד־ב־ר`), with the original query
 * string kept as is (a campaign tag, `form`, …); null when the path is already canonical.
 */
export function canonicalRootHref(pathname: string, search: string): string | null {
  const route = parseRoute(pathname, search);
  if (route.name !== 'root') return null;
  const path = hrefFor({ ...route, form: null });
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

export function hrefFor(route: Route): string {
  switch (route.name) {
    case 'home':
      return '/';
    case 'roots':
      return route.letter ? `/roots/${encodeURIComponent(route.letter)}` : '/roots';
    case 'search':
      return `/search?q=${encodeURIComponent(route.q)}`;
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

const current = (): Route => parseRoute(window.location.pathname, window.location.search);
const currentPath = (): string => window.location.pathname + window.location.search;

export function useRoute(): [Route, Navigate] {
  const [route, setRoute] = useState<Route>(current);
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
      setRoute(current());
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const navigate = useCallback<Navigate>((r, opts = {}) => {
    const href = hrefFor(r);
    const same = href === currentPath();
    if (same || opts.replace) window.history.replaceState(null, '', href);
    else window.history.pushState(null, '', href);
    shown.current = currentPath();
    setRoute(r);
    if (opts.scroll !== false) window.scrollTo(0, 0);
  }, []);
  return [route, navigate];
}
