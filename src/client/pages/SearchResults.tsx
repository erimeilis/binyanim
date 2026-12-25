import { fetchSearch } from '@/src/client/api';
import { DataLangProvider, useLang, useText } from '@/src/client/lang';
import SearchBox, { type OnResults, type OnSearchDone } from '@/src/client/components/common/SearchBox';
import { WordGroups } from '@/src/client/components/root/RootWords';
import WordPanel from '@/src/client/components/root/WordPanel';
import VerbCard from '@/src/client/components/verb/VerbCard';
import type { Navigate } from '@/src/client/router';
import { isVerbHit, type SearchHit, type WordHit } from '@/src/shared/types';
import { useLoaded } from '@/src/client/useLoaded';
import { usePageTitle } from '@/src/client/usePageTitle';

/** What a search found: the verbs, then the other words by part of speech, in the panels a root's page has for its words. */
export function Hits({ hits, navigate }: { hits: readonly SearchHit[]; navigate?: Navigate }) {
  const text = useText().words;
  const verbs = hits.filter(isVerbHit);
  const words = hits.filter((h): h is WordHit => !isVerbHit(h));
  return (
    <div className="space-y-5 pt-4">
      {verbs.length > 0 && (
        <WordPanel pos="verb" title={text.verbs} count={verbs.length}>
          {verbs.map((h) => (
            <VerbCard key={h.verbId} hit={h} navigate={navigate} />
          ))}
        </WordPanel>
      )}
      <WordGroups words={words} rootOf={(w) => w} navigate={navigate} />
    </div>
  );
}

export default function SearchResults({ q, navigate, initialHits, onResults, onDone }: {
  q: string;
  navigate?: Navigate;
  /** Hits the search box already fetched for this q in this language. */
  initialHits?: SearchHit[];
  /** For the page's own search box, shown only while there is no query (the header has none then). */
  onResults?: OnResults;
  onDone?: OnSearchDone;
}) {
  const lang = useLang();
  const text = useText();
  usePageTitle(text.title.search(q));
  const { data: hits, lang: hitsLang, failed } = useLoaded({ item: q.trim() ? q : null, lang, load: () => fetchSearch(q, lang), known: initialHits });

  if (!q.trim()) {
    return (
      <div className="space-y-4">
        <h1 className="page-title">{text.search.label}</h1>
        <p>{text.search.intro}</p>
        <SearchBox navigate={navigate} onResults={onResults} onDone={onDone} />
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <h1 className="page-title">
        {text.search.resultsFor} {text.search.quotes[0]}<bdi className="font-normal [overflow-wrap:anywhere]">{q}</bdi>{text.search.quotes[1]}
      </h1>
      {!hits && !failed && <output className="block">{text.search.searching}</output>}
      {failed && <p role="alert" className="text-danger">{text.search.failed}</p>}
      {hits && hits.length === 0 && <p>{text.search.none}</p>}
      {hits && hits.length > 0 && (
        <DataLangProvider lang={hitsLang}>
          <Hits hits={hits} navigate={navigate} />
        </DataLangProvider>
      )}
    </div>
  );
}
