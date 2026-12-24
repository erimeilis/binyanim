import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Footer from './components/Footer';
import LangSwitch from './components/LangSwitch';
import Link from './components/Link';
import Logo from './components/Logo';
import NotFound from './components/NotFound';
import SearchBox from './components/SearchBox';
import ThemeSwitch from './components/ThemeSwitch';
import Home from './pages/Home';
import MishkalimPage from './pages/MishkalimPage';
import RootPage from './pages/RootPage';
import RootsBrowser from './pages/RootsBrowser';
import SearchResults from './pages/SearchResults';
import ShapePage from './pages/ShapePage';
import type { Lang } from '../shared/lang';
import { LangProvider, useText } from './lang';
import { pageKey, useRoute, type Routing } from './router';
import type { SearchHit } from '../shared/types';

/** Tailwind's md breakpoint (48rem): from here the header search is inline, below it a phone overlay. */
const MD_UP = '(min-width: 48rem)';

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
  // An empty search page has its own box and no header search. Home has its own on a phone, so the phone overlay is not offered there.
  const headerSearch = !(route.name === 'search' && !route.q.trim());
  const overlay = headerSearch && route.name !== 'home';
  const searchOpen = overlay && searchOpenOn === page;
  // A search finishing later reads the overlay state of that moment, not of the render that started it.
  const searchOpenNow = useRef(searchOpen);
  searchOpenNow.current = searchOpen;
  // Leaving the page closes the overlay for good, so Back does not reopen it with the keyboard up.
  useEffect(() => setSearchOpenOn(null), [page]);
  // Closing the overlay remounts the box: a search still in flight is dropped, not navigated to later.
  const [closes, setCloses] = useState(0);
  // What was typed when a new layout swapped the search field: the field that replaces it starts with this.
  const [draft, setDraft] = useState<{ page: string; q: string } | null>(null);
  const kept = draft?.page === page ? draft.q : undefined;
  useEffect(() => setDraft(null), [page]);
  const pageNow = useRef(page);
  pageNow.current = page;
  const searchTrigger = useRef<HTMLButtonElement>(null);
  // The trigger is inert while covered, so it can take focus back only after the overlay has closed.
  const refocusTrigger = useRef(false);
  const closeSearch = () => {
    refocusTrigger.current = true;
    setSearchOpenOn(null);
    setDraft(null);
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
  // Crossing the md breakpoint (rotating, resizing) resets the header search: widening ends the phone overlay, so no
  // visible control stays inert; narrowing hides the inline field, so a search still in flight is dropped (remount).
  // Widening hides the home page's own field, which is dropped the same way. The typed text stays.
  const homeSearch = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wide = window.matchMedia(MD_UP);
    const isSearch = (el: Element | null) =>
      !!el && (el === searchTrigger.current || !!searchArea.current?.contains(el) || !!homeSearch.current?.contains(el));
    // Chrome takes focus from a control the new width hides before it reports the change, so that loss is remembered.
    let hiddenWithFocus = false;
    const onFocusOut = ({ target }: FocusEvent) => {
      hiddenWithFocus = target instanceof Element && isSearch(target) && target.getClientRects().length === 0;
    };
    const onFocusIn = () => {
      hiddenWithFocus = false;
    };
    const end = () => {
      // Focus in the search controls (either field, Search, Close) follows to the control that stays visible; elsewhere it stays put.
      const hadFocus = hiddenWithFocus || isSearch(document.activeElement);
      hiddenWithFocus = false;
      setSearchOpenOn(null);
      const hides = wide.matches ? homeSearch.current : searchArea.current;
      if (hides) {
        setDraft({ page: pageNow.current, q: hides.querySelector('input')?.value ?? '' });
        setCloses((n) => n + 1);
      }
      if (hadFocus) {
        requestAnimationFrame(() => {
          const field = (wide.matches ? searchArea : homeSearch).current?.querySelector('input');
          (field ?? searchTrigger.current)?.focus();
          field?.setSelectionRange(field.value.length, field.value.length);
        });
      }
    };
    wide.addEventListener('change', end);
    document.addEventListener('focusout', onFocusOut);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      wide.removeEventListener('change', end);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, []);
  useEffect(() => {
    if (route.name === 'notFound') document.title = text.title.notFound;
  }, [route, text]);
  return (
    <div className="flex min-h-screen flex-col">
      {/* One row at every width, so its height is fixed (the scroll offset in styles.css matches it) and the
          DOM order — logo, Browse roots, Mishkalim, search, language, theme — is also the visual order for keyboard focus. */}
      <header className="site-header sticky top-0 z-20 border-b border-rule bg-page">
        <div className="frame relative flex h-13 items-center gap-[min(1rem,3vw)] sm:gap-8">
          <div inert={searchOpen} className="shrink-0">
            <Link to={{ name: 'home' }} navigate={navigate} className="flex min-h-11 items-center gap-2.5">
              <Logo />
            </Link>
          </div>
          <nav inert={searchOpen} aria-label={text.nav.primary} className="mr-auto flex min-w-0 gap-[min(1rem,3vw)] sm:gap-8 md:shrink-0">
            <Link to={{ name: 'roots', letter: null }} navigate={navigate} current={route.name === 'roots'} className="control min-w-0 shrink">
              {/* One inline run, so the space after "Browse" stays; under 35rem it reads "Roots". With enlarged text on a
                  small phone both links shrink and are cut short, so the controls after them stay on screen. */}
              <span className="truncate">
                <span className="hidden min-[35rem]:inline">{`${text.nav.browse} `}</span>
                <span className="capitalize min-[35rem]:normal-case">{text.nav.browseNoun}</span>
              </span>
            </Link>
            <Link to={{ name: 'mishkalim' }} navigate={navigate} current={route.name === 'mishkalim' || route.name === 'mishkal'} className="control min-w-0 shrink">
              <span className="truncate">{text.nav.mishkalim}</span>
            </Link>
          </nav>
          {overlay && (
            // Phones: a search icon that opens the field over the header row.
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
              className="control icon-control md:hidden!"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" className="icon">
                <circle cx="8.5" cy="8.5" r="5.5" />
                <path d="m13 13 4 4" />
              </svg>
            </button>
          )}
          {headerSearch && (
            <div
              ref={searchArea}
              className={`${searchOpen ? 'frame absolute inset-0 z-10 flex items-center gap-3 bg-page' : 'hidden'} md:static md:z-auto md:flex md:w-84 md:min-w-0 md:p-0`}
            >
              {/* On the results page the header box holds the query: the page has no second box.
                  Keyed by the page (not the open verb or form), so a draft survives taps on one root and a pending search is dropped on leaving. */}
              <SearchBox
                key={`${page}#${closes}`}
                compact
                navigate={navigate}
                initial={kept ?? (route.name === 'search' ? route.q : undefined)}
                onResults={onResults}
                onDone={searchDone}
              />
              <button type="button" aria-label={text.search.close} onClick={closeSearch} className="control icon-control md:hidden!">
                <svg aria-hidden="true" viewBox="0 0 20 20" className="icon">
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            </div>
          )}
          {/* Covered by the phone search overlay: out of reach until it closes. */}
          <div inert={searchOpen} className="flex shrink-0 items-center gap-[min(1rem,3vw)] sm:gap-8">
            <LangSwitch onSwitch={switchLang} />
            <ThemeSwitch />
          </div>
        </div>
      </header>
      <div className="frame flex flex-1 flex-col pt-8">
        <main ref={mainRef} tabIndex={-1} className="flex-1 focus:outline-none">
          {route.name === 'home' && <Home navigate={navigate} onResults={onResults} onDone={searchDone} searchRef={homeSearch} searchKey={closes} searchDraft={kept} />}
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
          {route.name === 'mishkalim' && <MishkalimPage navigate={navigate} />}
          {route.name === 'mishkal' && <ShapePage id={route.id} navigate={navigate} />}
          {route.name === 'notFound' && <NotFound navigate={navigate} />}
        </main>
        <Footer />
      </div>
    </div>
  );
}
