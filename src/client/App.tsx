import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Footer from './components/Footer';
import LangSwitch from './components/LangSwitch';
import Link from './components/Link';
import Logo from './components/Logo';
import SearchBox from './components/SearchBox';
import ThemeSwitch from './components/ThemeSwitch';
import Home from './pages/Home';
import RootPage from './pages/RootPage';
import RootsBrowser from './pages/RootsBrowser';
import SearchResults from './pages/SearchResults';
import type { Lang } from '../shared/lang';
import { LangProvider, useText } from './lang';
import { pageKey, useRoute, type Routing } from './router';
import type { SearchHit } from '../shared/types';

/** Tailwind's sm breakpoint (40rem): from here the header search is inline, below it a phone overlay. */
const SM_UP = '(min-width: 40rem)';

export default function App() {
  const routing = useRoute();
  return (
    <LangProvider lang={routing.lang}>
      <Site {...routing} />
    </LangProvider>
  );
}

function Site({ route, lang, navigate, switchLang }: Routing) {
  const text = useText();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const [initialRoot] = useState(() => window.__ROOT__);
  const [primed, setPrimed] = useState<{ q: string; hits: SearchHit[]; lang: Lang } | null>(null);
  const onResults = (q: string, hits: SearchHit[], hitsLang: Lang) => setPrimed({ q, hits, lang: hitsLang });
  // The page the phone search overlay was opened on: leaving that page closes it.
  const [searchOpenOn, setSearchOpenOn] = useState<string | null>(null);
  const page = pageKey(route);
  // Home and an empty search page have no header search, so the overlay can never be open (or anything inert) there.
  const headerSearch = route.name !== 'home' && !(route.name === 'search' && !route.q.trim());
  const searchOpen = headerSearch && searchOpenOn === page;
  // A search finishing later reads the overlay state of that moment, not of the render that started it.
  const searchOpenNow = useRef(searchOpen);
  searchOpenNow.current = searchOpen;
  // Leaving the page closes the overlay for good, so Back does not reopen it with the keyboard up.
  useEffect(() => setSearchOpenOn(null), [page]);
  // Closing the overlay remounts the box: a search still in flight is dropped, not navigated to later.
  const [closes, setCloses] = useState(0);
  const searchTrigger = useRef<HTMLButtonElement>(null);
  // The trigger is inert while covered, so it can take focus back only after the overlay has closed.
  const refocusTrigger = useRef(false);
  const closeSearch = () => {
    refocusTrigger.current = true;
    setSearchOpenOn(null);
    setCloses((n) => n + 1);
  };
  useEffect(() => {
    if (searchOpen || !refocusTrigger.current) return;
    refocusTrigger.current = false;
    searchTrigger.current?.focus();
  }, [searchOpen]);
  // After a header search lands (new page or this one), focus moves to the main content: the field it came
  // from is gone or hidden, and the result is where reading starts.
  const mainRef = useRef<HTMLElement>(null);
  const focusMain = useRef(false);
  const searchArea = useRef<HTMLDivElement>(null);
  const searchDone = (hadFocus: boolean, leftPage: boolean) => {
    // Only when focus would be lost (it is in the search box that is closing or unmounting, or nowhere):
    // never pull it from where the user moved it. Every search box (header, home, empty search page) reports here.
    const at = document.activeElement;
    // The phone overlay also holds Close search: focus anywhere in it is lost when it closes.
    const lost = hadFocus || !at || at === document.body || !!searchArea.current?.contains(at);
    // Focus moves only when the field disappears: the page changes (the box unmounts) or the phone overlay closes.
    // Within the same page on desktop the field stays visible, so it keeps focus for refining the search.
    focusMain.current = lost && (leftPage || searchOpenNow.current);
    setSearchOpenOn(null);
  };
  useEffect(() => {
    if (!focusMain.current) return;
    focusMain.current = false;
    mainRef.current?.focus({ preventScroll: true });
  });
  // Crossing the sm breakpoint (rotating, resizing) resets the header search: widening ends the phone overlay, so no
  // visible control stays inert; narrowing hides the inline field, so a search still in flight is dropped (remount).
  useEffect(() => {
    const wide = window.matchMedia(SM_UP);
    const end = () => {
      // Focus in the search controls (field, Search, Close) follows to the control that stays visible; elsewhere it stays put.
      const at = document.activeElement;
      const hadFocus = !!at && (at === searchTrigger.current || !!searchArea.current?.contains(at));
      setSearchOpenOn(null);
      if (!wide.matches) setCloses((n) => n + 1);
      if (hadFocus) {
        requestAnimationFrame(() => {
          if (wide.matches) searchArea.current?.querySelector('input')?.focus();
          else searchTrigger.current?.focus();
        });
      }
    };
    wide.addEventListener('change', end);
    return () => wide.removeEventListener('change', end);
  }, []);
  useEffect(() => {
    if (route.name === 'notFound') document.title = text.title.notFound;
  }, [route, text]);
  return (
    <div className="min-h-screen">
      {/* One row at every width, so its height is fixed (the scroll offset in styles.css matches it) and the
          DOM order — logo, search, Browse roots, language, theme — is also the visual order for keyboard focus. */}
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur dark:border-stone-800 dark:bg-stone-950/95">
        <div className="relative mx-auto flex h-15 max-w-6xl items-center gap-2 px-4 sm:gap-5 sm:px-6 lg:px-8">
          <div inert={searchOpen} className="shrink-0">
          <Link
            to={{ name: 'home' }}
            navigate={navigate}
            className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300"
          >
            <Logo />
          </Link>
          </div>
          <div className="flex flex-1 justify-end">
            {/* Home and an empty search page show their own search box, so the header has none there. */}
            {headerSearch && (
              <>
                {/* Phones: a search icon that opens the field over the header row. */}
                <button
                  ref={searchTrigger}
                  inert={searchOpen}
                  type="button"
                  aria-label={text.search.label}
                  aria-expanded={searchOpen}
                  onClick={() => {
                    // Reveal and focus within the tap itself: iOS Safari opens the keyboard only for focus inside the gesture.
                    flushSync(() => setSearchOpenOn(page));
                    searchArea.current?.querySelector('input')?.focus();
                  }}
                  className="inline-flex size-11 items-center justify-center rounded-full text-stone-700 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-sky-700 sm:hidden dark:text-stone-200 dark:hover:bg-stone-800 dark:focus-visible:outline-sky-300"
                >
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-5">
                    <circle cx="8.5" cy="8.5" r="5.5" />
                    <path d="m13 13 4 4" />
                  </svg>
                </button>
                <div
                  ref={searchArea}
                  className={`${searchOpen ? 'absolute inset-0 z-10 flex items-center gap-2 bg-white px-4 dark:bg-stone-950' : 'hidden'} sm:static sm:z-auto sm:flex sm:w-full sm:justify-end sm:bg-transparent sm:p-0 dark:sm:bg-transparent`}
                >
                  {/* On the results page the header box holds the query: the page has no second box.
                      Keyed by the page (not the open verb or form), so a draft survives taps on one root and a pending search is dropped on leaving. */}
                  <SearchBox
                    key={`${page}#${closes}`}
                    compact
                    navigate={navigate}
                    initial={route.name === 'search' ? route.q : undefined}
                    onResults={onResults}
                    onDone={searchDone}
                  />
                  <button
                    type="button"
                    aria-label={text.search.close}
                    onClick={closeSearch}
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-stone-700 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-sky-700 sm:hidden dark:text-stone-200 dark:hover:bg-stone-800 dark:focus-visible:outline-sky-300"
                  >
                    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-5">
                      <path d="m5 5 10 10M15 5 5 15" />
                    </svg>
                  </button>
                </div>
              </>
            )}
          </div>
          {/* Covered by the phone search overlay: out of reach until it closes. */}
          <div inert={searchOpen} className="flex shrink-0 items-center gap-1 sm:gap-3">
            <nav aria-label={text.nav.primary}>
              <Link
                to={{ name: 'roots', letter: null }}
                navigate={navigate}
                current={route.name === 'roots'}
                className="inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-2 text-sm font-medium text-stone-700 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-sky-700 aria-current:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800 dark:focus-visible:outline-sky-300 dark:aria-current:bg-stone-800"
              >
                {/* One inline run, so the space after "Browse" stays; under 480px it reads "Roots". */}
                <span>
                  <span className="hidden min-[480px]:inline">{`${text.nav.browse} `}</span>
                  <span className="capitalize min-[480px]:normal-case">{text.nav.browseNoun}</span>
                </span>
              </Link>
            </nav>
            <LangSwitch onSwitch={switchLang} />
            <ThemeSwitch />
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:px-8">
        <main ref={mainRef} tabIndex={-1} className="focus:outline-none">
          {route.name === 'home' && <Home navigate={navigate} onResults={onResults} onDone={searchDone} />}
          {route.name === 'roots' && <RootsBrowser letter={route.letter} navigate={navigate} />}
          {route.name === 'search' && <SearchResults
              q={route.q}
              navigate={navigate}
              initialHits={primed?.q === route.q && primed.lang === lang ? primed.hits : undefined}
              onResults={onResults}
              onDone={searchDone}
            />}
          {route.name === 'root' && (
            <RootPage
              route={route}
              initial={initialRoot?.key === route.key ? initialRoot : undefined}
              navigate={navigate}
            />
          )}
          {route.name === 'notFound' && (
            <div className="space-y-2">
              <h1 className="text-2xl font-bold">{text.notFound.heading}</h1>
              <Link to={{ name: 'home' }} navigate={navigate} className="underline">
                {text.notFound.back}
              </Link>
            </div>
          )}
        </main>
        <Footer />
      </div>
    </div>
  );
}
