import { fetchRoots, fetchRootStats } from '@/src/client/api';
import { DataLangProvider, useDataLang, useLang, useText } from '@/src/client/lang';
import Link from '@/src/client/components/common/Link';
import { LETTERS } from '@/src/shared/hebrew';
import type { Navigate } from '@/src/client/router';
import { rootRoute } from '@/src/shared/route';
import { isProductive, PRODUCTIVE_MIN } from '@/src/shared/productive';
import type { RootCounts, RootListItem } from '@/src/shared/types';
import BinyanBadge from '@/src/client/components/root/BinyanBadge';
import { listMeaning } from '@/src/shared/listMeaning';
import { useLoaded } from '@/src/client/useLoaded';
import { usePageTitle } from '@/src/client/usePageTitle';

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

function RootList({ items, navigate }: { items: RootListItem[]; navigate?: Navigate }) {
  const written = useDataLang();
  return (
    <ul className="columns-[20rem] gap-x-14">
      {items.map((r) => (
        <li key={r.key} className="break-inside-avoid border-b border-rule">
          <Link
            to={rootRoute(r.key)}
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

export default function RootsBrowser({ letter, navigate }: { letter: string | null; navigate?: Navigate }) {
  const lang = useLang();
  const text = useText();
  usePageTitle(letter ? text.title.rootsLetter(letter) : text.title.roots);
  // The site-wide counts are a nicety: without them the page still works.
  const { data: stats } = useLoaded({ item: 'stats', load: fetchRootStats });
  const { data: items, lang: itemsLang, failed } = useLoaded({ item: letter, lang, load: (first) => fetchRoots(first, lang) });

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
      {letter && !items && !failed && <output className="block">{text.loading}</output>}
      {failed && <p role="alert" className="text-danger">{text.roots.failed}</p>}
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
          <DataLangProvider lang={itemsLang}>
            <RootList items={items} navigate={navigate} />
          </DataLangProvider>
        </>
      )}
    </div>
  );
}
