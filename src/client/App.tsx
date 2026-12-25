import { useEffect, useState } from 'react';
import Footer from './components/layout/Footer';
import Header from './components/layout/Header';
import type { OnResults } from './components/common/SearchBox';
import NotFound from './components/common/NotFound';
import Home from './pages/Home';
import MishkalimPage from './pages/MishkalimPage';
import RootPage from './pages/RootPage';
import RootsBrowser from './pages/RootsBrowser';
import SearchResults from './pages/SearchResults';
import ShapePage from './pages/ShapePage';
import type { Lang } from '@/src/shared/lang';
import type { SearchHit } from '@/src/shared/types';
import { LangProvider } from './lang';
import { useRoute, type Routing } from './router';
import { useSiteSearch, type SiteSearch } from './useSiteSearch';

export default function App() {
  const routing = useRoute();
  return (
    <LangProvider lang={routing.lang}>
      <Site {...routing} />
    </LangProvider>
  );
}

/** The last search that landed on the search page, so that page need not fetch its hits again. */
interface LastSearch { q: string; hits: SearchHit[]; lang: Lang }

/** The frame around every page: header, main content, footer. */
function Site({ route, lang, reveal, navigate, switchLang }: Routing) {
  const search = useSiteSearch(route);
  const [lastSearch, setLastSearch] = useState<LastSearch | null>(null);
  const onResults: OnResults = (q, hits, hitsLang) => setLastSearch({ q, hits, lang: hitsLang });
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return (
    <div className="flex min-h-screen flex-col">
      <Header route={route} navigate={navigate} switchLang={switchLang} search={search} onResults={onResults} />
      <div className="frame flex flex-1 flex-col pt-8">
        <main ref={search.main} tabIndex={-1} className="flex-1 focus:outline-none">
          <Page route={route} lang={lang} reveal={reveal} navigate={navigate} search={search} lastSearch={lastSearch} onResults={onResults} />
        </main>
        <Footer />
      </div>
    </div>
  );
}

/** The page of the current address. */
function Page({ route, lang, reveal, navigate, search, lastSearch, onResults }: Omit<Routing, 'switchLang'> & {
  search: SiteSearch;
  lastSearch: LastSearch | null;
  onResults: OnResults;
}) {
  // The root the Worker put in the page it served.
  const [servedRoot] = useState(() => window.__ROOT__);
  switch (route.name) {
    case 'home':
      return <Home navigate={navigate} onResults={onResults} onDone={search.onDone} searchRef={search.homeBox} searchKey={search.round} searchDraft={search.draft} />;
    case 'roots':
      return <RootsBrowser letter={route.letter} navigate={navigate} />;
    case 'search': {
      const known = lastSearch?.q === route.q && lastSearch.lang === lang ? lastSearch.hits : undefined;
      return <SearchResults q={route.q} navigate={navigate} initialHits={known} onResults={onResults} onDone={search.onDone} />;
    }
    case 'root':
      return <RootPage route={route} initial={servedRoot?.key === route.key ? servedRoot : undefined} reveal={reveal} navigate={navigate} />;
    case 'mishkalim':
      return <MishkalimPage navigate={navigate} />;
    case 'mishkal':
      return <ShapePage id={route.id} navigate={navigate} />;
    case 'notFound':
      return <NotFound navigate={navigate} />;
  }
}
