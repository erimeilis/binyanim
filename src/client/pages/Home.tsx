import EndingsTable from '@/src/client/components/verb/EndingsTable';
import Menorah from '@/src/client/components/diagrams/Menorah';
import SearchBox, { type OnResults, type OnSearchDone } from '@/src/client/components/common/SearchBox';
import type { RefObject } from 'react';
import { useText } from '@/src/client/lang';
import type { Navigate } from '@/src/client/router';
import { usePageTitle } from '@/src/client/usePageTitle';

export default function Home({ navigate, onResults, onDone, searchRef, searchKey, searchDraft }: {
  navigate?: Navigate;
  onResults?: OnResults;
  onDone?: OnSearchDone;
  /** The phone search field's wrapper, for moving focus when the layout changes. */
  searchRef?: RefObject<HTMLDivElement | null>;
  /** A new key drops a search in flight, once this field is hidden. */
  searchKey?: number;
  /** What was typed in the header's field before the layout changed to this one. */
  searchDraft?: string;
}) {
  const text = useText();
  usePageTitle(text.title.home);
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
