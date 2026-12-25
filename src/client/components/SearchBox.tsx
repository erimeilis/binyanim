import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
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
  float: 'absolute inset-x-0 top-full mt-px bg-page py-1.5',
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
  const fieldId = useId();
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
      // A word of another language opens its result in that language; the search page then fetches the meanings in it.
      const landing = hits[0]?.lang ?? lang;
      if (target.name === 'search' && landing === lang) onResults?.(query, hits, lang);
      const shown = parseRoute(window.location.pathname, window.location.search);
      // Leaving the page unmounts this box (and the header box keyed by the page); within a page it stays.
      const leftPage = pageKey(target) !== pageKey(shown);
      // A match on the root already shown stays in place: the root page brings the opened form into view itself.
      const sameRoot = target.name === 'root' && !leftPage;
      navigate(target, { scroll: !sameRoot, lang: landing });
      // On another root only a matched form is worth leaving the top of the page for.
      if (target.name === 'root' && (sameRoot || target.form)) requestReveal(hrefFor(target, landing));
      onDone?.(!!form.current?.contains(document.activeElement), leftPage);
    } catch {
      if (guard.current.isLatest(id)) setState('error');
    }
  }

  return (
    <form ref={form} role="search" aria-label={compact ? text.site : undefined} onSubmit={submit} className={`relative w-full min-w-0 ${compact ? '' : 'max-w-2xl'}`}>
      {/* Text on a line, like every control: the line lights up while the field is in use. */}
      <div className={`control field ${compact ? '' : 'field-page'}`}>
        <label htmlFor={fieldId}>
          <svg aria-hidden="true" viewBox="0 0 20 20" className="icon">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="m13 13 4 4" />
          </svg>
        </label>
        <input
          id={fieldId}
          type="search"
          name="q"
          dir="auto"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={text.placeholder}
          aria-label={text.label}
          ref={field}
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
            className="control icon-control"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="icon">
              <path d="m6 6 8 8M14 6l-8 8" />
            </svg>
          </button>
        )}
      </div>
      {/* In the header the messages float under the field, so the sticky header keeps its height. */}
      {state === 'loading' && <p role="status" className={`text-sm text-muted ${FEEDBACK[compact ? 'float' : 'flow']}`}>{text.searching}</p>}
      {state === 'error' && <p role="alert" className={`text-sm text-danger ${FEEDBACK[compact ? 'float' : 'flow']}`}>{text.failed}</p>}
    </form>
  );
}
