import { useEffect, useState } from 'react';
import { fetchSearch } from '../api';
import { DataLangProvider, useDataLang, useLang, useText } from '../lang';
import Link from '../components/Link';
import SearchBox from '../components/SearchBox';
import type { Lang } from '../../shared/lang';
import { requestReveal } from '../reveal';
import { hrefFor, type Route } from '../router';
import type { SearchHit } from '../../shared/types';
import { listMeaning } from '../../shared/listMeaning';

interface LoadedHits { q: string; lang: Lang; hits: SearchHit[] }

/**
 * The hits to show, or null while searching. Another query never shows them. A language switch keeps them until the new
 * ones land, or if that fails, by design (no flash): each still opens a real root, in the new language. "Nothing found" is not kept: it
 * says nothing about the new language.
 */
export function shownHits(loaded: LoadedHits | null, q: string, lang: Lang): SearchHit[] | null {
  if (loaded?.q !== q || (loaded.lang !== lang && loaded.hits.length === 0)) return null;
  return loaded.hits;
}

/** One entry per hit; the link in it covers the whole entry, so all of it can be pressed. */
function HitList({ hits, navigate }: { hits: SearchHit[]; navigate?: (r: Route) => void }) {
  const text = useText();
  const lang = useLang();
  const written = useDataLang();
  // Like a search that opens its only root: a matched form is brought into view.
  const open = navigate && ((to: Route) => {
    navigate(to);
    if (to.name === 'root' && to.form) requestReveal(hrefFor(to, lang));
  });
  return (
    <ul className="entries pt-4">
      {hits.map((h) => (
        <li key={h.verbId} className="relative transition-colors hover:text-lit has-focus-visible:text-lit">
          <Link to={{ name: 'root', key: h.key, binyan: h.binyan, slug: h.slug, form: h.matched.slot ?? null }} navigate={open} className="after:absolute after:inset-0 focus-visible:underline focus-visible:outline-none">
            <span className="text-[1.55rem] leading-snug" dir="rtl" lang="he">
              {h.lemma}
            </span>
          </Link>
          <span className="text-sm text-muted">
            {' '}
            · {text.binyan[h.binyan].name} · {text.search.root}{' '}
            <span className="text-lg" dir="rtl" lang="he">
              {h.root}
            </span>
          </span>
          {h.translation && <div lang={written.attr(h)} className="leading-snug">{listMeaning(h.translation, written.of(h))}</div>}
        </li>
      ))}
    </ul>
  );
}

export default function SearchResults({ q, navigate, initialHits, onResults, onDone }: {
  q: string;
  navigate?: (r: Route) => void;
  /** Hits the search box already fetched for this q in this language. */
  initialHits?: SearchHit[];
  /** For the page's own search box, shown only while there is no query (the header has none then). */
  onResults?: (q: string, hits: SearchHit[], lang: Lang) => void;
  /** For that box: see SearchBox onDone. */
  onDone?: (hadFocus: boolean, leftPage: boolean) => void;
}) {
  const lang = useLang();
  const text = useText();
  const [loaded, setLoaded] = useState<LoadedHits | null>(initialHits ? { q, lang, hits: initialHits } : null);
  const hits = shownHits(loaded, q, lang);
  const [error, setError] = useState(false);

  useEffect(() => {
    document.title = text.title.search(q);
  }, [q, text]);

  useEffect(() => {
    if (!q.trim()) return;
    if (initialHits) {
      setLoaded({ q, lang, hits: initialHits });
      setError(false);
      return;
    }
    let live = true;
    setError(false);
    fetchSearch(q, lang).then(
      (h) => live && setLoaded({ q, lang, hits: h }),
      () => live && setError(true),
    );
    return () => {
      live = false;
    };
  }, [q, lang, initialHits]);

  return (
    <div className="space-y-4">
      {!q.trim() && (
        <>
          <h1 className="page-title">{text.search.label}</h1>
          <p>{text.search.intro}</p>
          <SearchBox navigate={navigate} onResults={onResults} onDone={onDone} />
        </>
      )}
      {q.trim() && (
        <h1 className="page-title">
          {text.search.resultsFor} {text.search.quotes[0]}<bdi className="font-normal [overflow-wrap:anywhere]">{q}</bdi>{text.search.quotes[1]}
        </h1>
      )}
      {q.trim() && hits === null && !error && <p role="status">{text.search.searching}</p>}
      {error && <p role="alert" className="text-danger">{text.search.failed}</p>}
      {hits && hits.length === 0 && <p>{text.search.none}</p>}
      {hits && hits.length > 0 && (
        <DataLangProvider lang={loaded!.lang}>
          <HitList hits={hits} navigate={navigate} />
        </DataLangProvider>
      )}
    </div>
  );
}
