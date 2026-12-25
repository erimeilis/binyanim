import { useEffect, useId, useRef, useState, type RefObject, type SubmitEvent } from 'react';
import { fetchSearch } from '@/src/client/api';
import { splitLang, type Lang } from '@/src/shared/lang';
import { hitRoute } from '@/src/shared/route';
import { useText } from '@/src/client/lang';
import Icon, { SearchIcon } from './Icon';
import { pageKey, parseRoute, type Navigate, type Route } from '@/src/client/router';
import { isVerbHit, type SearchHit } from '@/src/shared/types';

/**
 * Where a search lands without a result list: the one root all hits share, with the matched verb and form open; else
 * null. On that page the other words stand far below the menorah, so a word that was typed itself is listed instead
 * (תאריך, a date, is also a form of a verb), unless the letters typed are the root's own.
 */
export function autoRoute(hits: SearchHit[]): Route | null {
  const verb = hits.find(isVerbHit);
  if (!verb || hits.some((h) => h.key !== verb.key)) return null;
  const wordTyped = hits.some((h) => !isVerbHit(h) && h.matched.kind === 'lemma') && !hits.some((h) => h.matched.kind === 'root');
  if (wordTyped) return null;
  return hitRoute(verb);
}

/**
 * Search in the language on screen when the answer (or a failure) arrives: after a switch meanwhile, the old language's hits could open
 * a root the query does not mean in the new one, so it asks again.
 */
export async function searchOnScreen(query: string, onScreen: () => Lang, search: (q: string, lang: Lang) => Promise<SearchHit[]> = fetchSearch): Promise<{ hits: SearchHit[]; lang: Lang }> {
  const lang = onScreen();
  const switched = () => onScreen() !== lang;
  const hits = await search(query, lang).catch((err: unknown) => {
    if (!switched()) throw err;
    return [];
  });
  return switched() ? searchOnScreen(query, onScreen, search) : { hits, lang };
}

/** Where the search messages sit: under the field in the page flow, or floating under it in the header. */
const FEEDBACK = {
  flow: 'mt-1',
  float: 'absolute inset-x-0 top-full mt-px bg-page py-1.5',
};

/** Receives the hits, with their language, when a search lands on the search page, so that page need not fetch them again. */
export type OnResults = (q: string, hits: SearchHit[], lang: Lang) => void;
/**
 * Called once a search has landed somewhere, with whether its box held focus then: the box is about to close or
 * unmount, so the caller can move focus on (the header also closes its phone overlay).
 */
export type OnSearchDone = (hadFocus: boolean, leftPage: boolean) => void;

interface Landing { navigate?: Navigate; onResults?: OnResults; onDone?: OnSearchDone }

/** Runs the searches of one box: `start` one, or `discard` the one in flight. */
function useSearch(form: RefObject<HTMLFormElement | null>, { navigate, onResults, onDone }: Landing) {
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');
  /** The search in flight; a newer one, a cleared field or a closed box ends it. */
  const request = useRef<AbortController>(null);
  useEffect(() => () => request.current?.abort(), []);

  /** Shows what a search found: the one root of all hits, or the search page. */
  function land(go: Navigate, query: string, { hits, lang }: { hits: SearchHit[]; lang: Lang }) {
    const target = autoRoute(hits) ?? { name: 'search' as const, q: query };
    // A word of another language opens its result in that language; the search page then fetches the meanings in it.
    const landing = hits[0]?.lang ?? lang;
    if (target.name === 'search' && landing === lang) onResults?.(query, hits, lang);
    const shown = parseRoute(window.location.pathname, window.location.search);
    // Leaving the page unmounts this box (and the header box keyed by the page); within a page it stays.
    const leftPage = pageKey(target) !== pageKey(shown);
    // A match on the root already shown stays in place: the root page brings the opened form into view itself.
    const sameRoot = target.name === 'root' && !leftPage;
    // On another root only a matched form is worth leaving the top of the page for.
    const reveal = target.name === 'root' && (sameRoot || !!target.form);
    go(target, { scroll: !sameRoot, lang: landing, reveal });
    onDone?.(!!form.current?.contains(document.activeElement), leftPage);
  }

  async function start(query: string) {
    if (!query || !navigate) return;
    request.current?.abort();
    request.current = new AbortController();
    const { signal } = request.current;
    setState('loading');
    try {
      const found = await searchOnScreen(query, () => splitLang(window.location.pathname).lang, (...search) => fetchSearch(...search, signal));
      if (signal.aborted) return;
      setState('idle');
      land(navigate, query, found);
    } catch {
      if (!signal.aborted) setState('error');
    }
  }

  function discard() {
    request.current?.abort();
    setState('idle');
  }

  return { state, start, discard };
}

export default function SearchBox({ initial = '', compact = false, ...landing }: Landing & { initial?: string; compact?: boolean }) {
  const text = useText().search;
  // In the header the messages float under the field, so the sticky header keeps its height.
  const feedback = FEEDBACK[compact ? 'float' : 'flow'];
  const [q, setQ] = useState(initial);
  const field = useRef<HTMLInputElement>(null);
  const fieldId = useId();
  const form = useRef<HTMLFormElement>(null);
  const { state, start, discard } = useSearch(form, landing);
  const submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    void start(q.trim());
  };

  return (
    <search aria-label={compact ? text.site : undefined} className={`relative block w-full min-w-0 ${compact ? '' : 'max-w-2xl'}`}>
      <form ref={form} onSubmit={submit}>
        {/* Text on a line, like every control: the line lights up while the field is in use. */}
        <div className={`control field ${compact ? '' : 'field-page'}`}>
          <label htmlFor={fieldId}>
            <SearchIcon />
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
                discard();
                setQ('');
                field.current?.focus();
              }}
              className="control icon-control"
            >
              <Icon>
                <path d="m6 6 8 8M14 6l-8 8" />
              </Icon>
            </button>
          )}
        </div>
        {state === 'loading' && <output className={`block text-sm text-muted ${feedback}`}>{text.searching}</output>}
        {state === 'error' && <p role="alert" className={`text-sm text-danger ${feedback}`}>{text.failed}</p>}
      </form>
    </search>
  );
}
