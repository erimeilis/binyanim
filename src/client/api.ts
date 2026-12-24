import type { Lang } from '../shared/lang';
import type { RootListItem, RootStats, RootView, SearchHit, ShapeCounts, ShapeView } from '../shared/types';

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return (await res.json()) as T;
}

/** `lang=…` for a query string; English is the API's default and sends none. */
const langParam = (lang: Lang, sep: '?' | '&'): string => (lang === 'en' ? '' : `${sep}lang=${lang}`);

export async function fetchRoot(key: string, lang: Lang = 'en'): Promise<RootView | null> {
  const inlined = window.__ROOT__;
  if (inlined && inlined.key === key && (inlined.lang ?? 'en') === lang) {
    delete window.__ROOT__;
    return inlined;
  }
  const res = await fetch(`/api/root/${encodeURIComponent(key)}${langParam(lang, '?')}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`root ${key}: ${res.status}`);
  return (await res.json()) as RootView;
}

export const fetchRoots = (letter: string, lang: Lang = 'en') =>
  getJson<RootListItem[]>(`/api/roots?letter=${encodeURIComponent(letter)}${langParam(lang, '&')}`);

export const fetchRootStats = () => getJson<RootStats>('/api/roots/stats');

export const fetchSearch = (q: string, lang: Lang = 'en') => getJson<SearchHit[]>(`/api/search?q=${encodeURIComponent(q)}${langParam(lang, '&')}`);

export const fetchShapeCounts = () => getJson<ShapeCounts>('/api/mishkalim');

/** The words of one shape of the wheel; null when the API knows no such shape. */
export async function fetchShape(id: string, lang: Lang = 'en'): Promise<ShapeView | null> {
  const res = await fetch(`/api/mishkal/${encodeURIComponent(id)}${langParam(lang, '?')}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`mishkal ${id}: ${res.status}`);
  return (await res.json()) as ShapeView;
}
