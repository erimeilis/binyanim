import { useEffect, useState } from 'react';
import { fetchRoots, fetchRootStats } from '../api';
import Link from '../components/Link';
import { LETTERS, type Route } from '../router';
import { isProductive, PRODUCTIVE_MIN } from '../../shared/productive';
import type { RootListItem, RootStats } from '../../shared/types';

/** "1,234 roots · 321 productive": a count line for the whole site or one letter. */
function Counts({ roots, productive }: RootStats) {
  return (
    <p className="text-stone-600 dark:text-stone-300">
      <span className="font-semibold text-stone-900 dark:text-stone-100">{roots.toLocaleString('en')}</span> {roots === 1 ? 'root' : 'roots'} ·{' '}
      <span className="font-semibold text-stone-900 dark:text-stone-100">{productive.toLocaleString('en')}</span> productive{' '}
      <span className="text-sm">(in {PRODUCTIVE_MIN} or more of the 7 binyanim)</span>
    </p>
  );
}

export default function RootsBrowser({ letter, navigate }: { letter: string | null; navigate?: (r: Route) => void }) {
  // Results and errors remember the letter they belong to, so going back to /roots (or to another letter)
  // never shows the previous letter's list or counts.
  const [loaded, setLoaded] = useState<{ letter: string; items: RootListItem[] } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [stats, setStats] = useState<RootStats | null>(null);
  const items = loaded && loaded.letter === letter ? loaded.items : null;
  const error = letter !== null && failed === letter;

  useEffect(() => {
    document.title = letter ? `Binyanim — roots ${letter}` : 'Binyanim — roots';
  }, [letter]);

  useEffect(() => {
    let live = true;
    // The site-wide counts are a nicety: without them the page still works.
    fetchRootStats().then(
      (s) => live && setStats(s),
      () => {},
    );
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!letter) return;
    let live = true;
    setLoaded(null);
    setFailed(null);
    fetchRoots(letter).then(
      (r) => live && setLoaded({ letter, items: r }),
      () => live && setFailed(letter),
    );
    return () => {
      live = false;
    };
  }, [letter]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Browse roots</h1>
      {stats && <Counts {...stats} />}
      <p>Pick the first letter of the root.</p>
      <nav dir="rtl" className="flex flex-wrap gap-2" aria-label="Letters">
        {LETTERS.map((l) => (
          <Link
            key={l}
            to={{ name: 'roots', letter: l }}
            navigate={navigate}
            lang="he"
            current={l === letter}
            className={`min-w-11 rounded border px-3 py-2 text-center text-xl ${l === letter ? 'border-stone-900 dark:border-stone-100 bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900' : 'border-stone-300 dark:border-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800'}`}
          >
            {l}
          </Link>
        ))}
      </nav>
      {letter && items === null && !error && <p role="status">Loading…</p>}
      {error && <p role="alert" className="text-red-700 dark:text-red-300">Could not load roots — try again.</p>}
      {items && items.length === 0 && <p>No roots for this letter.</p>}
      {items && items.length > 0 && (
        <>
          <h2 className="text-lg font-semibold">
            Roots starting with{' '}
            <span lang="he" dir="rtl">
              {letter}
            </span>
          </h2>
          <Counts roots={items.length} productive={items.filter((r) => isProductive(r.binyanCount)).length} />
          <ul className="gap-x-8 sm:columns-2 lg:columns-3">
            {items.map((r) => (
              <li key={r.key} className="break-inside-avoid border-b border-stone-100 dark:border-stone-800 py-1.5">
                <Link
                  to={{ name: 'root', key: r.key, binyan: null, slug: null, form: null }}
                  navigate={navigate}
                  className="flex cursor-pointer items-baseline gap-2 rounded px-1 hover:bg-stone-100 dark:hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-600 dark:focus-visible:ring-stone-400"
                >
                  <span className="shrink-0 text-xl" dir="rtl" lang="he">
                    {r.root}
                  </span>
                  <span className="min-w-0 flex-1 text-sm leading-snug text-stone-600 dark:text-stone-300">
                    {r.meaning}
                  </span>
                  <span
                    className={`shrink-0 text-xs tabular-nums ${isProductive(r.binyanCount) ? 'font-semibold text-stone-900 dark:text-stone-100' : 'text-stone-600 dark:text-stone-300'}`}
                    title={`in ${r.binyanCount} of the 7 binyanim${isProductive(r.binyanCount) ? ' (productive)' : ''}`}
                  >
                    {r.binyanCount}/7
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
