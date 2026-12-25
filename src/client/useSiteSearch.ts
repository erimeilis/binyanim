import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import type { OnSearchDone } from './components/common/SearchBox';
import { pageKey, type Route } from './router';

/** Tailwind's md breakpoint (48rem): from here the header search is inline, below it a phone overlay. */
const MD_UP = '(min-width: 48rem)';

/** The site's search boxes (header, home, empty search page) as one: the phone overlay, what was typed, and where focus goes. */
export interface SiteSearch {
  /** The header has a search box on this page. */
  inHeader: boolean;
  /** On a phone, that box opens over the header row from a search button. */
  hasOverlay: boolean;
  /** The phone overlay is open: it covers the rest of the header. */
  open: boolean;
  openOverlay: () => void;
  closeOverlay: () => void;
  /** Goes in the key of a search box: when it changes, the box starts again and a search still in flight is dropped. */
  round: number;
  /** What was typed on this page before a new layout swapped the search field. */
  draft: string | undefined;
  onDone: OnSearchDone;
  /** The phone's search button. */
  trigger: RefObject<HTMLButtonElement | null>;
  /** Around the header's search box. */
  headerBox: RefObject<HTMLDivElement | null>;
  /** Around the home page's search box. */
  homeBox: RefObject<HTMLDivElement | null>;
  /** The main content, which takes focus after a search. */
  main: RefObject<HTMLElement | null>;
}

interface SearchState { page: string; open: boolean; draft: string | undefined; round: number }

export function useSiteSearch(route: Route): SiteSearch {
  const page = pageKey(route);
  const trigger = useRef<HTMLButtonElement>(null);
  const headerBox = useRef<HTMLDivElement>(null);
  const homeBox = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);

  // An empty search page has its own box and no header search. Home has its own on a phone, so the phone overlay is not offered there.
  const inHeader = !(route.name === 'search' && !route.q.trim());
  const hasOverlay = inHeader && route.name !== 'home';

  // The overlay and the unfinished text belong to one page: on another one they start again, so Back does not reopen the
  // overlay with the keyboard up.
  const [state, setState] = useState<SearchState>({ page, open: false, draft: undefined, round: 0 });
  const here = state.page === page ? state : { page, open: false, draft: undefined, round: state.round };
  if (here !== state) setState(here);
  const open = hasOverlay && here.open;

  // A search that lands later reads the overlay state of that moment, not of the render that started it.
  const openNow = useRef(open);
  useLayoutEffect(() => {
    openNow.current = open;
  }, [open]);

  const openOverlay = () => {
    // Reveal and focus within the tap itself: iOS Safari opens the keyboard only for focus inside the gesture.
    flushSync(() => setState((s) => ({ ...s, open: true })));
    inputIn(headerBox)?.focus();
  };
  const closeOverlay = () => {
    // The trigger is inert while covered, so it can take focus back only once the overlay has closed.
    flushSync(() => setState((s) => ({ ...s, open: false, draft: undefined, round: s.round + 1 })));
    trigger.current?.focus();
  };

  const onDone = (hadFocus: boolean, leftPage: boolean) => {
    // Only when focus would be lost (it is in the search box that is closing or unmounting, or nowhere):
    // never pull it from where the user moved it.
    const at = document.activeElement;
    // The phone overlay also holds Close search: focus anywhere in it is lost when it closes.
    const lost = hadFocus || !at || at === document.body || !!headerBox.current?.contains(at);
    // Focus moves only when the field disappears: the page changes (the box unmounts) or the phone overlay closes.
    // Within the same page on desktop the field stays visible, so it keeps focus for refining the search.
    // It goes to the main content, where the result is read; that element is the same on every page.
    if (lost && (leftPage || openNow.current)) main.current?.focus({ preventScroll: true });
    setState((s) => ({ ...s, open: false }));
  };

  useWidthChange({ trigger, headerBox, homeBox }, (typed) =>
    setState((s) => (typed === null ? { ...s, open: false } : { ...s, open: false, draft: typed, round: s.round + 1 })));

  return {
    inHeader, hasOverlay, open, openOverlay, closeOverlay, round: here.round, draft: here.draft,
    onDone, trigger, headerBox, homeBox, main,
  };
}

const inputIn = (box: RefObject<HTMLElement | null>): HTMLInputElement | null | undefined => box.current?.querySelector('input');

/**
 * Crossing the md breakpoint (rotating, resizing) resets the search: widening ends the phone overlay, so no visible
 * control stays inert, and hides the home page's own field; narrowing hides the header's inline one. `reset` gets the
 * text typed in the field that is now hidden (null when there is none), and focus follows to the control that stays visible.
 */
function useWidthChange({ trigger, headerBox, homeBox }: Pick<SiteSearch, 'trigger' | 'headerBox' | 'homeBox'>, reset: (typed: string | null) => void): void {
  const onReset = useEffectEvent(reset);
  useEffect(() => {
    const wide = window.matchMedia(MD_UP);
    const isSearch = (el: Element | null) =>
      !!el && (el === trigger.current || !!headerBox.current?.contains(el) || !!homeBox.current?.contains(el));
    // Chrome takes focus from a control the new width hides before it reports the change, so that loss is remembered.
    let hiddenWithFocus = false;
    const onFocusOut = ({ target }: FocusEvent) => {
      hiddenWithFocus = target instanceof Element && isSearch(target) && target.getClientRects().length === 0;
    };
    const onFocusIn = () => {
      hiddenWithFocus = false;
    };
    const onChange = () => {
      // Focus in the search controls (either field, Search, Close) follows; elsewhere it stays put.
      const hadFocus = hiddenWithFocus || isSearch(document.activeElement);
      hiddenWithFocus = false;
      const hidden = wide.matches ? homeBox : headerBox;
      onReset(hidden.current ? (inputIn(hidden)?.value ?? '') : null);
      if (!hadFocus) return;
      requestAnimationFrame(() => {
        const field = inputIn(wide.matches ? headerBox : homeBox);
        (field ?? trigger.current)?.focus();
        field?.setSelectionRange(field.value.length, field.value.length);
      });
    };
    wide.addEventListener('change', onChange);
    document.addEventListener('focusout', onFocusOut);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      wide.removeEventListener('change', onChange);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [trigger, headerBox, homeBox]);
}
