import { useEffect, useState } from 'react';
import { fetchRoots } from '../api';
import Link from '../components/Link';
import { LETTERS, type Route } from '../router';
import type { RootListItem } from '../../shared/types';

export default function RootsBrowser({ letter, navigate }: { letter: string | null; navigate?: (r: Route) => void }) {
  const [items, setItems] = useState<RootListItem[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    document.title = letter ? `Binyanim — roots ${letter}` : 'Binyanim — roots';
  }, [letter]);

  useEffect(() => {
    if (!letter) return;
    let live = true;
    setItems(null);
    setError(false);
    fetchRoots(letter).then(
      (r) => live && setItems(r),
      () => live && setError(true),
    );
    return () => {
      live = false;
    };
  }, [letter]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Browse roots</h1>
      <p>Pick the first letter of the root.</p>
      <nav dir="rtl" className="flex flex-wrap gap-2" aria-label="Letters">
        {LETTERS.map((l) => (
          <Link
            key={l}
            to={{ name: 'roots', letter: l }}
            navigate={navigate}
            lang="he"
            className={`min-w-11 rounded border px-3 py-2 text-center text-xl ${l === letter ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300'}`}
          >
            {l}
          </Link>
        ))}
      </nav>
      {letter && items === null && !error && <p role="status">Loading…</p>}
      {error && <p role="alert" className="text-red-700">Could not load roots — try again.</p>}
      {items && items.length === 0 && <p>No roots for this letter.</p>}
      {items && items.length > 0 && (
        <ul className="space-y-1">
          {items.map((r) => (
            <li key={r.key}>
              <Link to={{ name: 'root', key: r.key, binyan: null, slug: null, form: null }} navigate={navigate} className="cursor-pointer rounded px-0.5 hover:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-600">
                <span className="text-xl" dir="rtl" lang="he">
                  {r.root}
                </span>
              </Link>
              <span className="text-stone-600"> · {r.binyanCount} of 7</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
