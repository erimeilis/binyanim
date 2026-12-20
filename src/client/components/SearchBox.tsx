import { useEffect, useRef, useState, type FormEvent } from 'react';
import { fetchSearch } from '../api';
import { createLatestGuard } from '../latestGuard';
import type { Route } from '../router';
import type { SearchHit } from '../../shared/types';

/** Where a search lands without a result list: the one root all hits share, with the matched verb and form open; else null. */
export function autoRoute(hits: SearchHit[]): Route | null {
  if (hits.length === 0 || new Set(hits.map((h) => h.key)).size !== 1) return null;
  const h = hits[0];
  return { name: 'root', key: h.key, binyan: h.binyan, slug: h.slug, form: h.matched.slot ?? null };
}

export default function SearchBox({ navigate, initial = '', onResults }: {
  navigate?: (r: Route) => void;
  initial?: string;
  /** Receives the hits when the box lands on the search page, so that page need not fetch them again. */
  onResults?: (q: string, hits: SearchHit[]) => void;
}) {
  const [q, setQ] = useState(initial);
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');
  const guard = useRef(createLatestGuard());
  useEffect(() => {
    const g = guard.current;
    return () => g.cancel();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    if (!query || !navigate) return;
    const id = guard.current.next();
    setState('loading');
    try {
      const hits = await fetchSearch(query);
      if (!guard.current.isLatest(id)) return;
      setState('idle');
      const target = autoRoute(hits);
      if (target) {
        navigate(target);
      } else {
        onResults?.(query, hits);
        navigate({ name: 'search', q: query });
      }
    } catch {
      if (guard.current.isLatest(id)) setState('error');
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md">
      <input
        type="search"
        dir="auto"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search a verb form, root or meaning"
        aria-label="Search"
        className="w-full rounded border border-stone-400 dark:border-stone-500 bg-white dark:bg-stone-900 placeholder:text-stone-600 dark:placeholder:text-stone-400 px-3 py-2 text-lg"
      />
      {state === 'loading' && <p role="status" className="mt-1 text-sm text-stone-600 dark:text-stone-300">Searching…</p>}
      {state === 'error' && <p role="alert" className="mt-1 text-sm text-red-700 dark:text-red-300">Search failed — try again.</p>}
    </form>
  );
}
