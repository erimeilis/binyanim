import { useEffect, useRef, useState } from 'react';
import { fetchRoot } from '../api';
import Menorah, { type SelectedVerb } from '../components/Menorah';
import RootLetters from '../components/RootLetters';
import RootNotes from '../components/RootNotes';
import RootWords from '../components/RootWords';
import Link from '../components/Link';
import { REVEAL_EVENT, revealHref } from '../reveal';
import VerbForms from '../components/VerbForms';
import { hrefFor, type Navigate, type Route } from '../router';
import type { FormSlot, RootView } from '../../shared/types';

type RootRoute = Extract<Route, { name: 'root' }>;

/** undefined = loading, null = not found, 'error' = the fetch failed. */
type Loaded = { key: string; root: RootView | null | 'error' | undefined };

const sameKey = (a: string, b: string) => a.normalize('NFC') === b.normalize('NFC');

/** A root the site does not have: the header search is the way on, so no second search box here. */
export function RootNotFound({ navigate }: { navigate?: Navigate }) {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Root not found</h1>
      <p>
        There is no root like that here. Search a verb form, a root or a meaning with the search at the top of the page, or{' '}
        <Link to={{ name: 'roots', letter: null }} navigate={navigate} className="underline">
          browse the roots
        </Link>
        .
      </p>
    </div>
  );
}

function RootHeading({ root }: { root: RootView }) {
  const filled = new Set(root.verbs.map((v) => v.binyan)).size;
  return (
    <header className="space-y-1">
      <h1 className="text-4xl font-bold" dir="rtl" lang="he">
        {root.radicals.length > 0 ? <RootLetters radicals={root.radicals} /> : root.root}
      </h1>
      <p className="text-sm text-stone-600 dark:text-stone-300">
        Root in {filled} of 7 binyanim.
      </p>
    </header>
  );
}

/** The menorah for one root: notes, arms with the root's verbs, and the opened verb's forms (below on a phone, beside from md up). */
export default function RootPage({ route, initial, navigate }: {
  route: RootRoute;
  /** The root's data when it is already at hand (inlined by the Worker); otherwise it is fetched. */
  initial?: RootView;
  navigate?: Navigate;
}) {
  const [loaded, setLoaded] = useState<Loaded>(() => ({
    key: route.key,
    root: initial && sameKey(initial.key, route.key) ? initial : undefined,
  }));
  const current = loaded.key === route.key ? loaded.root : undefined;

  useEffect(() => {
    if (loaded.key === route.key && loaded.root !== undefined) return;
    let live = true;
    setLoaded({ key: route.key, root: undefined });
    fetchRoot(route.key).then(
      (r) => live && setLoaded({ key: route.key, root: r }),
      () => live && setLoaded({ key: route.key, root: 'error' }),
    );
    return () => {
      live = false;
    };
    // Only a new key needs data; `loaded` is read to skip the fetch when the data is already here.
  }, [route.key]);

  const title = current === null ? 'root not found' : current && current !== 'error' ? current.root : route.key;
  useEffect(() => {
    document.title = `Binyanimator — ${title}`;
  }, [title]);

  // Scroll the forms into view after a verb is picked on a narrow screen (they open below the menorah).
  const formsRef = useRef<HTMLDivElement>(null);
  const picked = useRef(false);
  useEffect(() => {
    if (!picked.current) return;
    picked.current = false;
    if (window.matchMedia('(max-width: 767px)').matches) formsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [route.binyan, route.slug]);

  // A same-root search asks to see its match: the opened form, or the verb panel when no form matched, scrolls into
  // view if it is off screen (the sticky header is accounted for by scroll-padding). Taps never send this.
  // The request waits while the root is still loading: it runs once the forms panel has rendered.
  const [revealAsked, setRevealAsked] = useState(0);
  // The exact address a reveal was asked for: any other selection by the time it would run (Back, a tap, another
  // search) drops the request.
  const revealPending = useRef<string | null>(null);
  useEffect(() => {
    const ask = (event: Event) => {
      revealPending.current = revealHref(event);
      setRevealAsked((n) => n + 1);
    };
    window.addEventListener(REVEAL_EVENT, ask);
    return () => window.removeEventListener(REVEAL_EVENT, ask);
  }, []);
  useEffect(() => {
    if (revealPending.current === null) return;
    if (revealPending.current !== hrefFor(route)) {
      revealPending.current = null;
      return;
    }
    const panel = formsRef.current;
    if (!panel) return; // not rendered yet (data loading): stay pending
    const asked = revealPending.current;
    revealPending.current = null;
    requestAnimationFrame(() => {
      // The selection may have changed before this frame (a tap, Back): then the request is stale.
      if (window.location.pathname + window.location.search !== asked) return;
      const target = panel.querySelector<HTMLElement>('[aria-expanded="true"]') ?? panel;
      const r = target.getBoundingClientRect();
      const headerBottom = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      // A form must be wholly visible; for the panel fallback seeing its top is enough.
      const hidden = target === panel ? r.top < headerBottom || r.top > window.innerHeight - 40 : r.top < headerBottom || r.bottom > window.innerHeight;
      if (hidden) {
        target.scrollIntoView({ behavior: 'smooth', block: target === panel ? 'start' : 'center' });
      }
    });
  });

  if (current === undefined) return <p role="status">Loading…</p>;
  if (current === null) return <RootNotFound navigate={navigate} />;
  if (current === 'error') return <p role="alert" className="text-red-700 dark:text-red-300">Could not load this root — try again.</p>;

  const root = current;
  const verb = route.binyan && route.slug ? root.verbs.find((v) => v.binyan === route.binyan && v.slug === route.slug) : undefined;
  const form = verb && route.form ? verb.forms.find((f) => f.slot === route.form) : undefined;
  const highlight = (form?.breakdown?.changes ?? []).flatMap((c) => (c.noteIndex === null ? [] : [c.noteIndex]));

  const select = (v: SelectedVerb) => {
    if (v.binyan === route.binyan && v.slug === route.slug && route.form === null) return;
    picked.current = v.binyan !== route.binyan || v.slug !== route.slug;
    navigate?.({ name: 'root', key: route.key, binyan: v.binyan, slug: v.slug, form: null }, { scroll: false });
  };
  const tapForm = (slot: FormSlot) =>
    navigate?.({ ...route, form: route.form === slot ? null : slot }, { replace: true, scroll: false });
  const closeForm = () => navigate?.({ ...route, form: null }, { replace: true, scroll: false });

  return (
    <div className="space-y-6">
      <RootHeading root={root} />
      <RootNotes notes={root.notes} highlight={highlight} />
      <div className="space-y-6 md:grid md:grid-cols-2 md:items-start md:gap-6 md:space-y-0">
        <Menorah root={root} selected={verb ? { binyan: verb.binyan, slug: verb.slug } : null} onSelect={select} />
        <div ref={formsRef} className="min-w-0 scroll-mt-4">
          {verb ? (
            <VerbForms verb={verb} selected={form ? form.slot : null} onFormTap={tapForm} onFormClose={closeForm} notes={root.notes} radicals={root.radicals} />
          ) : route.binyan ? (
            <p className="text-stone-600 dark:text-stone-300">That verb is not on this root. Tap a verb on the menorah.</p>
          ) : (
            <p className="text-stone-600 dark:text-stone-300">Tap a verb on the menorah to see all its forms and how each one is built.</p>
          )}
        </div>
      </div>
      {/* A root from a Worker before words (inlined or fetched; an open tab can outlive a rollback) has none. */}
      <RootWords words={root.words ?? []} />
    </div>
  );
}
