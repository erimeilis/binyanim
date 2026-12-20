import { useEffect, useState } from 'react';
import Footer from './components/Footer';
import Link from './components/Link';
import ThemeSwitch from './components/ThemeSwitch';
import Home from './pages/Home';
import RootPage from './pages/RootPage';
import RootsBrowser from './pages/RootsBrowser';
import SearchResults from './pages/SearchResults';
import { useRoute } from './router';
import type { SearchHit } from '../shared/types';

export default function App() {
  const [route, navigate] = useRoute();
  const [initialRoot] = useState(() => window.__ROOT__);
  const [primed, setPrimed] = useState<{ q: string; hits: SearchHit[] } | null>(null);
  const onResults = (q: string, hits: SearchHit[]) => setPrimed({ q, hits });
  useEffect(() => {
    if (route.name === 'notFound') document.title = 'Binyanim — page not found';
  }, [route]);
  return (
    <div className={"mx-auto min-h-screen max-w-6xl px-4 sm:px-6 lg:px-8"}>
      <header className="flex flex-wrap items-center gap-3 py-4">
        <Link to={{ name: 'home' }} navigate={navigate} className="text-lg font-bold">
          Binyanim
        </Link>
        <ThemeSwitch />
      </header>
      <main>
        {route.name === 'home' && <Home navigate={navigate} onResults={onResults} />}
        {route.name === 'roots' && <RootsBrowser letter={route.letter} navigate={navigate} />}
        {route.name === 'search' && <SearchResults
            q={route.q}
            navigate={navigate}
            initialHits={primed?.q === route.q ? primed.hits : undefined}
            onResults={onResults}
          />}
        {route.name === 'root' && (
          <RootPage
            route={route}
            initial={initialRoot?.key === route.key ? initialRoot : undefined}
            navigate={navigate}
            onResults={onResults}
          />
        )}
        {route.name === 'notFound' && (
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Page not found</h1>
            <Link to={{ name: 'home' }} navigate={navigate} className="underline">
              Back to the home page
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
