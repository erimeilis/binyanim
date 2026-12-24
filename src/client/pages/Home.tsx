import EndingsTable from '../components/EndingsTable';
import Menorah from '../components/Menorah';
import SearchBox from '../components/SearchBox';
import { useEffect, type RefObject } from 'react';
import { useText } from '../lang';
import type { Lang } from '../../shared/lang';
import type { Route } from '../router';
import type { SearchHit } from '../../shared/types';

export default function Home({ navigate, onResults, onDone, searchRef, searchKey, searchDraft }: {
  navigate?: (r: Route) => void;
  onResults?: (q: string, hits: SearchHit[], lang: Lang) => void;
  /** For the search box: see SearchBox onDone. */
  onDone?: (hadFocus: boolean, leftPage: boolean) => void;
  /** The phone search field's wrapper, for moving focus when the layout changes. */
  searchRef?: RefObject<HTMLDivElement | null>;
  /** A new key drops a search in flight, once this field is hidden. */
  searchKey?: number;
  /** What was typed in the header's field before the layout changed to this one. */
  searchDraft?: string;
}) {
  const text = useText();
  useEffect(() => {
    document.title = text.title.home;
  }, [text]);
  return (
    // The menorah stands on the left of a wide screen; on a narrow one it comes between the intro and the endings.
    <div className="cols">
      <section className="space-y-3.5 lg:pt-6">
        <h1 className="page-title">{text.home.heading}</h1>
        <p className="max-w-[68ch] text-muted">{text.home.intro}</p>
        <p className="max-w-[68ch] text-muted">{text.home.binyanimText}</p>
        {/* From md up the header holds the search, as on every page. */}
        <div ref={searchRef} className="md:hidden">
          <SearchBox key={searchKey} initial={searchDraft} navigate={navigate} onResults={onResults} onDone={onDone} />
        </div>
      </section>
      <Menorah root={null} selected={null} />
      <EndingsTable />
    </div>
  );
}
