import { useEffect, useState } from 'react';
import { fetchRoots, fetchRootStats } from '../api';
import Link from '../components/Link';
import { LETTERS, type Route } from '../router';
import { isProductive, PRODUCTIVE_MIN } from '../../shared/productive';
import type { RootCounts, RootListItem, RootStats } from '../../shared/types';
import BinyanBadge from '../components/BinyanBadge';
import { listMeaning } from '../../shared/listMeaning';

/** The amber pill a productive count wears, on the letter tiles and in the count lines. */
const PRODUCTIVE_PILL = 'rounded-full bg-amber-100 px-1.5 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200';

/** "1,234 roots · 321 productive": a count line for the whole site or one letter; the productive count wears the tile's amber pill. */
function Counts({ roots, productive }: RootCounts) {
  return (
    <p className="text-stone-600 dark:text-stone-300">
      <span className="font-semibold text-stone-900 dark:text-stone-100">{roots.toLocaleString('en')}</span> {roots === 1 ? 'root' : 'roots'} ·{' '}
      <span className={PRODUCTIVE_PILL}>
        {productive.toLocaleString('en')}
      </span>{' '}
      productive <span className="text-sm">(in {PRODUCTIVE_MIN} or more of the 7 binyanim)</span>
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
    document.title = letter ? `Binyanimator — roots ${letter}` : 'Binyanimator — roots';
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
        {LETTERS.map((l) => {
          // An older Worker answers without byLetter: the tiles just go without counts.
          const counts = stats?.byLetter?.[l];
          const on = l === letter;
          return (
            <Link
              key={l}
              to={{ name: 'roots', letter: l }}
              navigate={navigate}
              current={on}
              className={`flex min-w-16 flex-col items-center rounded-xl px-2 py-1.5 transition-colors ${on ? 'bg-stone-900 text-white shadow-sm dark:bg-stone-100 dark:text-stone-900' : 'bg-stone-100 hover:bg-stone-200 dark:bg-stone-800/80 dark:hover:bg-stone-700'}`}
            >
              <span lang="he" className="text-2xl leading-tight">
                {l}
              </span>
              {counts && (
                <span dir="ltr" className="flex items-center gap-1 text-xs tabular-nums">
                  <span className={on ? '' : 'text-stone-600 dark:text-stone-300'}>
                    {counts.roots}
                    <span className="sr-only"> roots,</span>
                  </span>
                  <span className={PRODUCTIVE_PILL}>
                    {counts.productive}
                    <span className="sr-only"> productive</span>
                  </span>
                </span>
              )}
            </Link>
          );
        })}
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
                  className="flex cursor-pointer items-center gap-2 rounded px-1 hover:bg-stone-100 dark:hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-600 dark:focus-visible:ring-stone-400"
                >
                  <span className="shrink-0 text-xl" dir="rtl" lang="he">
                    {r.root}
                  </span>
                  <span className="min-w-0 flex-1 text-sm leading-snug text-stone-600 dark:text-stone-300">
                    {r.meaning && listMeaning(r.meaning)}
                  </span>
                  <BinyanBadge count={r.binyanCount} />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
