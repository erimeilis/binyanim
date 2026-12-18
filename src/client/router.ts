import { useCallback, useEffect, useState } from 'react';
import { SLOTS } from '../../content/endings';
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
    if (seg.length === 2) return { name: 'root', key: seg[1], binyan: null, slug: null, form: null };
    if (BINYAN_IDS.includes(seg[2])) {
      const form = new URLSearchParams(search).get('form');
      const slot = SLOTS.find((s) => s === form) ?? null;
      return { name: 'root', key: seg[1], binyan: seg[2] as Binyan, slug: seg[3], form: slot };
    }
  }
  return { name: 'notFound' };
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

export function useRoute(): [Route, Navigate] {
  const [route, setRoute] = useState<Route>(current);
  useEffect(() => {
    const onPop = () => {
      setRoute(current());
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const navigate = useCallback<Navigate>((r, opts = {}) => {
    const href = hrefFor(r);
    const same = href === window.location.pathname + window.location.search;
    if (same || opts.replace) window.history.replaceState(null, '', href);
    else window.history.pushState(null, '', href);
    setRoute(r);
    if (opts.scroll !== false) window.scrollTo(0, 0);
  }, []);
  return [route, navigate];
}
