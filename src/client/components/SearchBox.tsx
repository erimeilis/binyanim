import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { fetchSearch } from '../api';
import { splitLang, type Lang } from '../../shared/lang';
import { useText } from '../lang';
import { createLatestGuard } from '../latestGuard';
import { requestReveal } from '../reveal';
import { hrefFor, pageKey, parseRoute, type Navigate, type Route } from '../router';
import type { SearchHit } from '../../shared/types';

/** Where a search lands without a result list: the one root all hits share, with the matched verb and form open; else null. */
export function autoRoute(hits: SearchHit[]): Route | null {
  if (hits.length === 0 || new Set(hits.map((h) => h.key)).size !== 1) return null;
  const h = hits[0];
  return { name: 'root', key: h.key, binyan: h.binyan, slug: h.slug, form: h.matched.slot ?? null };
}

/**
 * Search in the language on screen when the answer (or a failure) arrives: after a switch meanwhile, the old language's hits could open
 * a root the query does not mean in the new one, so it asks again.
 */
export async function searchOnScreen(query: string, onScreen: () => Lang, search = fetchSearch): Promise<{ hits: SearchHit[]; lang: Lang }> {
  for (;;) {
    const lang = onScreen();
    try {
      const hits = await search(query, lang);
      if (onScreen() === lang) return { hits, lang };
    } catch (err) {
      if (onScreen() === lang) throw err;
    }
  }
}

/** Where the search messages sit: under the field in the page flow, or floating under it in the header. */
const FEEDBACK = {
  flow: 'mt-1',
  float: 'absolute left-0 top-full mt-1 rounded-md bg-white px-2 py-1 shadow-md dark:bg-stone-900',
};

export default function SearchBox({ navigate, initial = '', onResults, onDone, compact = false }: {
  navigate?: Navigate;
  initial?: string;
  compact?: boolean;
  /**
   * Called once a search has landed somewhere, with whether this box held focus then: the box is about to close or
   * unmount, so the caller can move focus on (the header also closes its phone overlay).
   */
  onDone?: (hadFocus: boolean, leftPage: boolean) => void;
  /** Receives the hits, with their language, when the box lands on the search page, so that page need not fetch them again. */
  onResults?: (q: string, hits: SearchHit[], lang: Lang) => void;
}) {
  const text = useText().search;
  const [q, setQ] = useState(initial);
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');
  const guard = useRef(createLatestGuard());
  const field = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const g = guard.current;
    return () => g.cancel();
  }, []);

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const query = q.trim();
    if (!query || !navigate) return;
    const id = guard.current.next();
    setState('loading');
    try {
      const onScreen = () => splitLang(window.location.pathname).lang;
      const { hits, lang } = await searchOnScreen(query, onScreen);
      if (!guard.current.isLatest(id)) return;
      setState('idle');
      const target = autoRoute(hits) ?? { name: 'search' as const, q: query };
      if (target.name === 'search') onResults?.(query, hits, lang);
      const shown = parseRoute(window.location.pathname, window.location.search);
      // Leaving the page unmounts this box (and the header box keyed by the page); within a page it stays.
      const leftPage = pageKey(target) !== pageKey(shown);
      // A match on the root already shown stays in place: the root page brings the opened form into view itself.
      const sameRoot = target.name === 'root' && !leftPage;
      navigate(target, sameRoot ? { scroll: false } : undefined);
      if (sameRoot) requestReveal(hrefFor(target, lang));
      onDone?.(!!form.current?.contains(document.activeElement), leftPage);
    } catch {
      if (guard.current.isLatest(id)) setState('error');
    }
  }

  return (
    <form ref={form} role="search" aria-label={compact ? text.site : undefined} onSubmit={submit} className={`relative w-full min-w-0 ${compact ? 'max-w-md' : 'max-w-xl'}`}>
      {/* A borderless filled field with the search icon inside and its own clear button; focus shows as a solid ring
          (sky-700 / sky-300, ≥3:1 against the field and page). The transparent outline is invisible in normal colours
          and is what forced-colors mode paints, since it drops the ring's box-shadow. */}
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-stone-500 dark:text-stone-400 ${compact ? 'left-3.5 size-4' : 'left-4 size-5'}`}
        >
          <circle cx="8.5" cy="8.5" r="5.5" />
          <path d="m13 13 4 4" />
        </svg>
        <input
          type="search"
          dir="auto"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={text.placeholder}
          aria-label={text.label}
          ref={field}
          className={`w-full appearance-none text-ellipsis rounded-full border-0 bg-stone-100 [&::-webkit-search-cancel-button]:hidden text-stone-900 transition-colors placeholder:text-stone-600 hover:bg-stone-200/70 focus:bg-white focus-visible:outline-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-sky-700 dark:bg-stone-800/80 dark:text-stone-100 dark:placeholder:text-stone-400 dark:hover:bg-stone-800 dark:focus:bg-stone-900 dark:focus-visible:ring-sky-300 ${compact ? 'min-h-11 pl-10 pr-11 sm:text-sm' : 'min-h-14 pl-12 pr-14 text-lg shadow-sm'}`}
        />
        {q !== '' && (
          <button
            type="button"
            aria-label={text.clear}
            onClick={() => {
              // Clearing discards the query: a search still in flight for it must not land.
              guard.current.next();
              setState('idle');
              setQ('');
              field.current?.focus();
            }}
            className={`absolute top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-full text-stone-500 hover:bg-stone-200 hover:text-stone-800 focus-visible:outline-2 focus-visible:outline-sky-700 dark:text-stone-400 dark:hover:bg-stone-700 dark:hover:text-stone-100 dark:focus-visible:outline-sky-300 ${compact ? 'right-1.5 size-8' : 'right-2.5 size-10'}`}
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-4">
              <path d="m6 6 8 8M14 6l-8 8" />
            </svg>
          </button>
        )}
      </div>
      {/* In the header the messages float under the field, so the sticky header keeps its height. */}
      {state === 'loading' && <p role="status" className={`text-sm text-stone-600 dark:text-stone-300 ${FEEDBACK[compact ? 'float' : 'flow']}`}>{text.searching}</p>}
      {state === 'error' && <p role="alert" className={`text-sm text-red-700 dark:text-red-300 ${FEEDBACK[compact ? 'float' : 'flow']}`}>{text.failed}</p>}
    </form>
  );
}
