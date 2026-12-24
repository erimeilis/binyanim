/**
 * A search asks the root page to bring its match into view. The request names the exact address the search selected
 * (root, verb and form) and waits here until that root has rendered. A later change of selection (Back, a tap, another
 * search) makes it stale: the router drops it. Taps and history navigation never send it.
 */
export const REVEAL_EVENT = 'binyanim:reveal';

let pending: string | null = null;

/** Called after navigating to the match. The event wakes a root page that is already on screen. */
export const requestReveal = (href: string): void => {
  pending = href;
  window.dispatchEvent(new Event(REVEAL_EVENT));
};

export const pendingReveal = (): string | null => pending;

export const dropReveal = (): void => {
  pending = null;
};

/**
 * How far to scroll (down is positive) so that the span top..bottom is wholly inside the view, or, when it is taller
 * than the view, so that it starts at the view's top. 0 when it is already visible.
 */
export function scrollToShow(top: number, bottom: number, viewTop: number, viewBottom: number): number {
  if (top >= viewTop && bottom <= viewBottom) return 0;
  return top < viewTop || bottom - top > viewBottom - viewTop ? top - viewTop : bottom - viewBottom;
}

/** Whether scrolling by that much puts the span top..bottom out of the view, above or below it. */
export const scrollsAway = (top: number, bottom: number, by: number, viewTop: number, viewBottom: number): boolean =>
  bottom - by <= viewTop || top - by >= viewBottom;

/** Page scrolling glides, unless the visitor asked their device for reduced motion. */
const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

/** The sticky header covers the top of the window; scroll-padding holds its height plus some air. */
const viewTop = (): number => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

/** The window's bottom edge, less some air. */
const viewBottom = (): number => window.innerHeight - 16;

/** Whether something this tall can be seen whole under the sticky header. */
export const fitsView = (height: number): boolean => height <= viewBottom() - viewTop();

/** Focus is on no control: its link or field is gone with the last page, or a search left it on <main> as a whole. */
const focusIsNowhere = (): boolean =>
  !document.activeElement || document.activeElement === document.body || document.activeElement.tagName === 'MAIN';

/**
 * Scrolls an element's top to the top of the view. Focus moves to it from something in the page that this scrolls away,
 * or from nowhere; anywhere else (the header) it stays.
 */
export function scrollToTop(el: HTMLElement): void {
  const by = el.getBoundingClientRect().top - viewTop();
  const at = document.activeElement;
  // The header is outside <main> and never scrolls away.
  const inPage = !focusIsNowhere() && at?.closest('main') && !el.contains(at) ? at.getBoundingClientRect() : null;
  // Measured before the scroll: with reduced motion it happens at once.
  const lost = focusIsNowhere() || (inPage !== null && scrollsAway(inPage.top, inPage.bottom, by, viewTop(), window.innerHeight));
  el.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  if (lost) el.focus({ preventScroll: true });
}

/** The same, only when its top is off screen. */
export function showTop(el: HTMLElement): void {
  const { top } = el.getBoundingClientRect();
  if (top < viewTop() || top > window.innerHeight - 40) scrollToTop(el);
}

/**
 * Scrolls the open form and its breakdown into view together, if any part is off screen; when the window is too low for
 * both, the one that matters: after a tap the breakdown, which then takes the form's focus with it; after a search the
 * form that matched, which also takes focus that is nowhere. False when no form is open.
 */
export function showOpenForm(panel: HTMLElement, matters: 'form' | 'breakdown'): boolean {
  const form = panel.querySelector<HTMLElement>('[aria-expanded="true"]');
  if (!form) return false;
  if (matters === 'form' && focusIsNowhere()) form.focus({ preventScroll: true });
  const row = form.getBoundingClientRect();
  const breakdown = document.getElementById(form.getAttribute('aria-controls') ?? '') ?? form;
  const opened = breakdown.getBoundingClientRect();
  const top = viewTop();
  const bottom = viewBottom();
  const bothFit = fitsView(opened.bottom - row.top);
  const by = scrollToShow(bothFit || matters === 'form' ? row.top : opened.top, opened.bottom, top, bottom);
  if (by === 0) return true;
  window.scrollBy({ top: by, behavior: scrollBehavior() });
  // Focus must not stay on a button that has just left the view.
  if (row.top - by < top && document.activeElement === form) breakdown.focus({ preventScroll: true });
  return true;
}
