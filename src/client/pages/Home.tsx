import EndingsTable from '../components/EndingsTable';
import Menorah from '../components/Menorah';
import SearchBox from '../components/SearchBox';
import { useEffect } from 'react';
import { useText } from '../lang';
import type { Lang } from '../../shared/lang';
import type { Route } from '../router';
import type { SearchHit } from '../../shared/types';

export default function Home({ navigate, onResults, onDone }: {
  navigate?: (r: Route) => void;
  onResults?: (q: string, hits: SearchHit[], lang: Lang) => void;
  /** For the search box: see SearchBox onDone. */
  onDone?: (hadFocus: boolean, leftPage: boolean) => void;
}) {
  const text = useText();
  useEffect(() => {
    document.title = text.title.home;
  }, [text]);
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">{text.home.heading}</h1>
        <p className="max-w-prose">{text.home.intro}</p>
        <SearchBox navigate={navigate} onResults={onResults} onDone={onDone} />
      </section>
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="space-y-2">
          <h2 className="text-xl font-semibold">{text.home.binyanim}</h2>
          <p className="text-sm text-stone-600 dark:text-stone-300">
            {text.home.binyanimText}
          </p>
          <Menorah root={null} selected={null} />
        </section>
        <section>
          <EndingsTable />
        </section>
      </div>
    </div>
  );
}
