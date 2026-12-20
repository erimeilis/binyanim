import { useEffect, useState } from 'react';
import { fetchSearch } from '../api';
import Link from '../components/Link';
import SearchBox from '../components/SearchBox';
import { BINYANIM } from '../../../content/binyanim';
import type { Route } from '../router';
import type { SearchHit } from '../../shared/types';

export default function SearchResults({ q, navigate, initialHits, onResults }: {
  q: string;
  navigate?: (r: Route) => void;
  /** Hits the search box already fetched for this q. */
  initialHits?: SearchHit[];
  onResults?: (q: string, hits: SearchHit[]) => void;
}) {
  const [hits, setHits] = useState<SearchHit[] | null>(initialHits ?? null);
  const [error, setError] = useState(false);

  useEffect(() => {
    document.title = `Binyanim — search ${q}`;
  }, [q]);

  useEffect(() => {
    if (!q.trim()) return;
    if (initialHits) {
      setHits(initialHits);
      setError(false);
      return;
    }
    let live = true;
    setHits(null);
    setError(false);
    fetchSearch(q).then(
      (h) => live && setHits(h),
      () => live && setError(true),
    );
    return () => {
      live = false;
    };
  }, [q, initialHits]);

  return (
    <div className="space-y-4">
      <SearchBox key={q} navigate={navigate} initial={q} onResults={onResults} />
      {q.trim() && hits === null && !error && <p role="status">Searching…</p>}
      {error && <p role="alert" className="text-red-700 dark:text-red-300">Search failed — try again.</p>}
      {hits && hits.length === 0 && <p>No results</p>}
      {hits && hits.length > 0 && (
        <ul className="space-y-2">
          {hits.map((h) => (
            <li key={h.verbId} className="rounded border border-stone-200 dark:border-stone-700 dark:bg-stone-900 p-3">
              <Link to={{ name: 'root', key: h.key, binyan: h.binyan, slug: h.slug, form: h.matched.slot ?? null }} navigate={navigate} className="cursor-pointer rounded px-0.5 hover:bg-stone-200 dark:hover:bg-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-600 dark:focus-visible:ring-stone-400">
                <span className="text-xl" dir="rtl" lang="he">
                  {h.lemma}
                </span>
              </Link>
              <span className="text-sm text-stone-600 dark:text-stone-300">
                {' '}
                · {BINYANIM.find((b) => b.id === h.binyan)?.name} · root{' '}
                <span className="text-lg" dir="rtl" lang="he">
                  {h.root}
                </span>
              </span>
              {h.translation && <div className="text-sm">{h.translation}</div>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
