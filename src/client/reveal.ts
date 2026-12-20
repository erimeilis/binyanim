/**
 * A search that lands on the root already shown asks the root page to bring its match into view (the router keeps
 * the scroll position for it). The request names the exact address the search selected (root, verb and form), so a
 * later change of selection — Back, a tap, another search — makes it stale. Taps and history navigation never send it.
 */
export const REVEAL_EVENT = 'binyanim:reveal';

export const requestReveal = (href: string): void => {
  window.dispatchEvent(new CustomEvent<string>(REVEAL_EVENT, { detail: href }));
};

export const revealHref = (event: Event): string | null =>
  event instanceof CustomEvent && typeof event.detail === 'string' ? event.detail : null;
