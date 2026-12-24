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

/** A productive count's colour, under the letters and in the count lines. */
const PRODUCTIVE = 'text-active';

/** "1,234 roots · 321 productive": a count line for the whole site or one letter; the productive count has the colour it has under the letters. */
function Counts({ roots, productive }: RootCounts) {
  const text = useText();
  return (
    <p className="text-muted">
      <span className="text-ink">{text.count.number(roots)}</span> {text.count.rootsWord(roots)} ·{' '}
      <span className={PRODUCTIVE}>
        {text.count.number(productive)}
      </span>{' '}
      {text.roots.productive(productive)} <span className="text-sm">{text.roots.productiveMeans(PRODUCTIVE_MIN)}</span>
    </p>
  );
}

function RootList({ items, navigate }: { items: RootListItem[]; navigate?: (r: Route) => void }) {
  const written = useDataLang();
  return (
    <ul className="columns-[20rem] gap-x-14">
      {items.map((r) => (
        <li key={r.key} className="break-inside-avoid border-b border-rule">
          <Link
            to={{ name: 'root', key: r.key, binyan: null, slug: null, form: null }}
            navigate={navigate}
            className="row-link group flex min-h-13 items-center gap-3 py-1"
          >
            <span className="min-w-20 shrink-0 text-2xl" dir="rtl" lang="he">
              {r.root}
            </span>
            <span lang={written.attr(r)} className="meaning min-w-0 flex-1 leading-snug text-muted transition-colors group-hover:text-ink">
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
    <div className="space-y-5">
      <h1 className="page-title">{`${text.nav.browse} ${text.nav.browseNoun}`}</h1>
      {stats && <Counts {...stats} />}
      <p>{text.roots.pick}</p>
      <nav dir="rtl" className="grid grid-cols-[repeat(auto-fill,minmax(4rem,1fr))] gap-x-3 gap-y-4" aria-label={text.roots.letters}>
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
              className="control flex-col justify-center gap-1 pb-2"
            >
              <span lang="he" className={`text-3xl leading-tight ${on ? '' : 'text-ink'}`}>
                {l}
              </span>
              {counts && (
                <span dir="ltr" className="flex items-center gap-1.5 text-[0.8125rem] tabular-nums">
                  <span className="text-muted">
                    {counts.roots}
                    <span className="sr-only"> {text.count.rootsWord(counts.roots)},</span>
                  </span>
                  <span className={PRODUCTIVE}>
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
      {error && <p role="alert" className="text-danger">{text.roots.failed}</p>}
      {items && items.length === 0 && <p>{text.roots.none}</p>}
      {items && items.length > 0 && (
        <>
          <h2 className="section-title pt-6">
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
