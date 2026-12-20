import type { RootListItem, RootStats, RootView, SearchHit } from '../shared/types';

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return (await res.json()) as T;
}

export async function fetchRoot(key: string): Promise<RootView | null> {
  const inlined = window.__ROOT__;
  if (inlined && inlined.key === key) {
    delete window.__ROOT__;
    return inlined;
  }
  const res = await fetch(`/api/root/${encodeURIComponent(key)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`root ${key}: ${res.status}`);
  return (await res.json()) as RootView;
}

export const fetchRoots = (letter: string) =>
  getJson<RootListItem[]>(`/api/roots?letter=${encodeURIComponent(letter)}`);

export const fetchRootStats = () => getJson<RootStats>('/api/roots/stats');

export const fetchSearch = (q: string) => getJson<SearchHit[]>(`/api/search?q=${encodeURIComponent(q)}`);
