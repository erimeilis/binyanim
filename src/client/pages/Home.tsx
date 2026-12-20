import EndingsTable from '../components/EndingsTable';
import Link from '../components/Link';
import Menorah from '../components/Menorah';
import SearchBox from '../components/SearchBox';
import { useEffect } from 'react';
import type { Route } from '../router';
import type { SearchHit } from '../../shared/types';

export default function Home({ navigate, onResults }: {
  navigate?: (r: Route) => void;
  onResults?: (q: string, hits: SearchHit[]) => void;
}) {
  useEffect(() => {
    document.title = 'Binyanim — home';
  }, []);
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">How Hebrew verb forms are built</h1>
        <p className="max-w-prose">Seven binyanim, arranged as a menorah. Search any verb form to see how it is put together.</p>
        <SearchBox navigate={navigate} onResults={onResults} />
      </section>
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="space-y-2">
          <h2 className="text-xl font-semibold">The seven binyanim</h2>
          <p className="text-sm text-stone-600 dark:text-stone-300">
            Each arm is one binyan: its past-tense pattern (C marks a root letter) and what it means. Passive binyanim sit on
            top, active ones below, Hitpa&apos;el in the middle.
          </p>
          <Menorah root={null} selected={null} />
        </section>
        <section>
          <EndingsTable />
        </section>
      </div>
      <p>
        <Link to={{ name: 'roots', letter: null }} navigate={navigate} className="underline">
          Browse roots
        </Link>
      </p>
    </div>
  );
}
