import { SLOTS } from '../../content/endings';
import { shapeById } from '../../content/shapes';
import { LETTERS, parseRootKey } from './hebrew';
import { splitLang } from './lang';
import type { Binyan, FormSlot } from './types';

export type Route =
  | { name: 'home' }
  | { name: 'roots'; letter: string | null }
  | { name: 'search'; q: string }
  | { name: 'mishkalim' }
  | { name: 'mishkal'; id: string }
  | { name: 'root'; key: string; binyan: Binyan | null; slug: string | null; form: FormSlot | null }
  | { name: 'notFound' };

const BINYAN_IDS: readonly string[] = ['paal', 'nifal', 'piel', 'pual', 'hifil', 'hufal', 'hitpael'];

function decode(part: string): string | null {
  try {
    return decodeURIComponent(part);
  } catch {
    return null;
  }
}

/**
 * The page an address shows, for the client and the Worker both; its language prefix is `splitLang`'s business and does
 * not change the route.
 */
export function parseRoute(pathname: string, search: string): Route {
  const parts = splitLang(pathname).path.split('/').filter((p) => p !== '');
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
  if (seg[0] === 'mishkalim' && seg.length === 1) return { name: 'mishkalim' };
  // A shape's address is its id as written, so one shape has one address.
  if (seg[0] === 'mishkalim' && seg.length === 2 && shapeById(seg[1])) return { name: 'mishkal', id: seg[1] };
  if (seg[0] === 'r' && (seg.length === 2 || seg.length === 4)) {
    // `ד־ב־ר`, pointed and non-NFC spellings give `דבר`; any other character is not a root.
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
