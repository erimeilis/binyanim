import { useEffect, useState } from 'react';
import { fetchRoots, fetchRootStats } from '../api';
import { DataLangProvider, useDataLang, useLang, useText } from '../lang';
import Link from '../components/Link';
import { LETTERS } from '../../shared/hebrew';
import type { Lang } from '../../shared/lang';
import type { Route } from '../router';
import { isProductive, PRODUCTIVE_MIN } from '../../shared/productive';
import type { RootCounts, RootListItem, RootStats } from '../../shared/types';
import BinyanBadge from '../components/BinyanBadge';
import { listMeaning } from '../../shared/listMeaning';

/** The amber pill a productive count wears, on the letter tiles and in the count lines. */
const PRODUCTIVE_PILL = 'rounded-full bg-amber-100 px-1.5 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200';

/** "1,234 roots · 321 productive": a count line for the whole site or one letter; the productive count wears the tile's amber pill. */
function Counts({ roots, productive }: RootCounts) {
  const text = useText();
  return (
    <p className="text-stone-600 dark:text-stone-300">
      <span className="font-semibold text-stone-900 dark:text-stone-100">{text.count.number(roots)}</span> {text.count.rootsWord(roots)} ·{' '}
      <span className={PRODUCTIVE_PILL}>
        {text.count.number(productive)}
      </span>{' '}
      {text.roots.productive(productive)} <span className="text-sm">{text.roots.productiveMeans(PRODUCTIVE_MIN)}</span>
    </p>
  );
}

function RootList({ items, navigate }: { items: RootListItem[]; navigate?: (r: Route) => void }) {
  const written = useDataLang();
  return (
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
            <span lang={written.attr(r)} className="min-w-0 flex-1 text-sm leading-snug text-stone-600 dark:text-stone-300">
              {r.meaning && listMeaning(r.meaning, written.of(r))}
            </span>
            <BinyanBadge count={r.binyanCount} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function RootsBrowser({ letter, navigate }: { letter: string | null; navigate?: (r: Route) => void }) {
  const lang = useLang();
  const text = useText();
  // Results and errors remember the letter they belong to, so going back to /roots (or to another letter)
  // never shows the previous letter's list or counts. A language switch keeps the list until the new one lands, or if that fails.
  const [loaded, setLoaded] = useState<{ letter: string; lang: Lang; items: RootListItem[] } | null>(null);
  const [failed, setFailed] = useState<{ letter: string; lang: Lang } | null>(null);
  const [stats, setStats] = useState<RootStats | null>(null);
  const items = loaded && loaded.letter === letter ? loaded.items : null;
  const error = letter !== null && failed?.letter === letter && failed.lang === lang;

  useEffect(() => {
    document.title = letter ? text.title.rootsLetter(letter) : text.title.roots;
  }, [letter, text]);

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
    setFailed(null);
    fetchRoots(letter, lang).then(
      (r) => live && setLoaded({ letter, lang, items: r }),
      () => live && setFailed({ letter, lang }),
    );
    return () => {
      live = false;
    };
  }, [letter, lang]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{`${text.nav.browse} ${text.nav.browseNoun}`}</h1>
      {stats && <Counts {...stats} />}
      <p>{text.roots.pick}</p>
      <nav dir="rtl" className="flex flex-wrap gap-2" aria-label={text.roots.letters}>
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
                    <span className="sr-only"> {text.count.rootsWord(counts.roots)},</span>
                  </span>
                  <span className={PRODUCTIVE_PILL}>
                    {counts.productive}
                    <span className="sr-only"> {text.roots.productive(counts.productive)}</span>
                  </span>
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      {letter && items === null && !error && <p role="status">{text.loading}</p>}
      {error && <p role="alert" className="text-red-700 dark:text-red-300">{text.roots.failed}</p>}
      {items && items.length === 0 && <p>{text.roots.none}</p>}
      {items && items.length > 0 && (
        <>
          <h2 className="text-lg font-semibold">
            {text.roots.startingWith}{' '}
            <span lang="he" dir="rtl">
              {letter}
            </span>
          </h2>
          <Counts roots={items.length} productive={items.filter((r) => isProductive(r.binyanCount)).length} />
          <DataLangProvider lang={loaded!.lang}>
            <RootList items={items} navigate={navigate} />
          </DataLangProvider>
        </>
      )}
    </div>
  );
}
