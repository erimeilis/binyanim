import type { Lang } from '@/src/shared/lang';
import type { RootListItem, RootStats, RootView, SearchHit, ShapeCounts, ShapeView } from '@/src/shared/types';

/** An address of the API; English is what it answers in unless asked, so it is not named. */
function apiUrl(path: string, lang: Lang = 'en', params: Record<string, string> = {}): string {
  const query = new URLSearchParams(lang === 'en' ? params : { ...params, lang });
  return query.size === 0 ? path : `${path}?${query}`;
}

async function read<T>(url: string, res: Response): Promise<T> {
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return (await res.json()) as T;
}

const getJson = async <T>(url: string, signal?: AbortSignal): Promise<T> => read<T>(url, await fetch(url, { signal }));

/** The same, with null for what the API does not know. */
async function getJsonOrNull<T>(url: string): Promise<T | null> {
  const res = await fetch(url);
  return res.status === 404 ? null : read<T>(url, res);
}

export const fetchRoot = (key: string, lang?: Lang) => getJsonOrNull<RootView>(apiUrl(`/api/root/${encodeURIComponent(key)}`, lang));

export const fetchRoots = (letter: string, lang?: Lang) => getJson<RootListItem[]>(apiUrl('/api/roots', lang, { letter }));

export const fetchRootStats = () => getJson<RootStats>('/api/roots/stats');

/** `words=1`: this client shows other words than verbs too (one from before them would fail on such a hit). */
export const fetchSearch = (q: string, lang?: Lang, signal?: AbortSignal) =>
  getJson<SearchHit[]>(apiUrl('/api/search', lang, { q, words: '1' }), signal);

export const fetchShapeCounts = () => getJson<ShapeCounts>('/api/mishkalim');

/** The words of one shape of the wheel; null when the API knows no such shape. */
export const fetchShape = (id: string, lang?: Lang) => getJsonOrNull<ShapeView>(apiUrl(`/api/mishkal/${encodeURIComponent(id)}`, lang));
