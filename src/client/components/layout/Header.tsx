import { useText } from '@/src/client/lang';
import { pageKey, type Routing } from '@/src/client/router';
import type { SiteSearch } from '@/src/client/useSiteSearch';
import LangSwitch from './LangSwitch';
import Link from '@/src/client/components/common/Link';
import Logo from './Logo';
import Icon, { SearchIcon } from '@/src/client/components/common/Icon';
import SearchBox, { type OnResults } from '@/src/client/components/common/SearchBox';
import ThemeSwitch from './ThemeSwitch';

type HeaderProps = Pick<Routing, 'route' | 'navigate' | 'switchLang'> & {
  search: SiteSearch;
  onResults: OnResults;
};

/**
 * One row at every width, so its height is fixed (the scroll offset in styles.css matches it) and the DOM order (logo,
 * Browse roots, Mishkalim, search, language, theme) is also the visual order for keyboard focus. On a phone the open
 * search covers the row, and everything under it is inert until it closes.
 */
export default function Header({ route, navigate, switchLang, search, onResults }: HeaderProps) {
  return (
    <header className="site-header sticky top-0 z-20 border-b border-rule bg-page">
      <div className="frame relative flex h-13 items-center gap-[min(1rem,3vw)] sm:gap-8">
        <div inert={search.open} className="shrink-0">
          <Link to={{ name: 'home' }} navigate={navigate} className="flex min-h-11 items-center gap-2.5">
            <Logo />
          </Link>
        </div>
        <HeaderNav route={route} navigate={navigate} inert={search.open} />
        {search.hasOverlay && <SearchButton search={search} />}
        {search.inHeader && <HeaderSearch route={route} navigate={navigate} search={search} onResults={onResults} />}
        <div inert={search.open} className="flex shrink-0 items-center gap-[min(1rem,3vw)] sm:gap-8">
          <LangSwitch onSwitch={switchLang} />
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}

/** Browse roots and Mishkalim. */
function HeaderNav({ route, navigate, inert }: Pick<Routing, 'route' | 'navigate'> & { inert: boolean }) {
  const text = useText().nav;
  return (
    <nav inert={inert} aria-label={text.primary} className="mr-auto flex min-w-0 gap-[min(1rem,3vw)] sm:gap-8 md:shrink-0">
      <Link to={{ name: 'roots', letter: null }} navigate={navigate} current={route.name === 'roots'} className="control min-w-0 shrink">
        {/* One inline run, so the space after "Browse" stays; under 35rem it reads "Roots". With enlarged text on a
            small phone both links shrink and are cut short, so the controls after them stay on screen. */}
        <span className="truncate">
          <span className="hidden min-[35rem]:inline">{`${text.browse} `}</span>
          <span className="capitalize min-[35rem]:normal-case">{text.browseNoun}</span>
        </span>
      </Link>
      <Link to={{ name: 'mishkalim' }} navigate={navigate} current={route.name === 'mishkalim' || route.name === 'mishkal'} className="control min-w-0 shrink">
        <span className="truncate">{text.mishkalim}</span>
      </Link>
    </nav>
  );
}

/** Phones: a search icon that opens the field over the header row. */
function SearchButton({ search }: { search: SiteSearch }) {
  const text = useText().search;
  return (
    <button
      ref={search.trigger}
      inert={search.open}
      type="button"
      aria-label={text.label}
      aria-expanded={search.open}
      onClick={search.openOverlay}
      className="control icon-control md:hidden!"
    >
      <SearchIcon />
    </button>
  );
}

/** The search field: inline from the md breakpoint up, over the whole row while it is open on a phone. */
function HeaderSearch({ route, navigate, search, onResults }: Omit<HeaderProps, 'switchLang'>) {
  const text = useText().search;
  return (
    <div
      ref={search.headerBox}
      className={`${search.open ? 'frame absolute inset-0 z-10 flex items-center gap-3 bg-page' : 'hidden'} md:static md:z-auto md:flex md:w-84 md:min-w-0 md:p-0`}
    >
      {/* On the results page the header box holds the query: the page has no second box.
          Keyed by the page (not the open verb or form), so a draft survives taps on one root and a pending search is dropped on leaving. */}
      <SearchBox
        key={`${pageKey(route)}#${search.round}`}
        compact
        navigate={navigate}
        initial={search.draft ?? (route.name === 'search' ? route.q : undefined)}
        onResults={onResults}
        onDone={search.onDone}
      />
      <button type="button" aria-label={text.close} onClick={search.closeOverlay} className="control icon-control md:hidden!">
        <Icon>
          <path d="m5 5 10 10M15 5 5 15" />
        </Icon>
      </button>
    </div>
  );
}
