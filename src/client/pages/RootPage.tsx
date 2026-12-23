import { useEffect, useRef, useState } from 'react';
import { fetchRoot } from '../api';
import type { Lang } from '../../shared/lang';
import { DataLangProvider, useLang, useText } from '../lang';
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

/** undefined = none yet, null = not found. */
type Loaded = { key: string; lang: Lang; root: RootView | null | undefined };

const sameKey = (a: string, b: string) => a.normalize('NFC') === b.normalize('NFC');

/** A root the site does not have: the header search is the way on, so no second search box here. */
export function RootNotFound({ navigate }: { navigate?: Navigate }) {
  const text = useText().root.missing;
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">{text.heading}</h1>
      <p>
        {text.text}{' '}
        <Link to={{ name: 'roots', letter: null }} navigate={navigate} className="underline">
          {text.link}
        </Link>
        {text.after}
      </p>
    </div>
  );
}

function RootHeading({ root }: { root: RootView }) {
  const text = useText();
  const filled = new Set(root.verbs.map((v) => v.binyan)).size;
  return (
    <header className="space-y-1">
      <h1 className="text-4xl font-bold" dir="rtl" lang="he">
        {root.radicals.length > 0 ? <RootLetters radicals={root.radicals} /> : root.root}
      </h1>
      <p className="text-sm text-stone-600 dark:text-stone-300">
        {text.root.inBinyanim(filled)}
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
  const lang = useLang();
  const text = useText();
  const [loaded, setLoaded] = useState<Loaded>(() => ({
    key: route.key,
    lang,
    root: initial && sameKey(initial.key, route.key) && (initial.lang ?? 'en') === lang ? initial : undefined,
  }));
  const [failed, setFailed] = useState<{ key: string; lang: Lang } | null>(null);
  const error = failed?.key === route.key && failed.lang === lang;
  // After a language switch the page keeps the old language's data until the new one lands, or if that fails. An old
  // "not found" is not kept: it would hide that the new request failed.
  const current = loaded.key === route.key && (loaded.root !== null || loaded.lang === lang) ? loaded.root : undefined;

  useEffect(() => {
    if (loaded.key === route.key && loaded.lang === lang && loaded.root !== undefined) return;
    let live = true;
    setFailed(null);
    if (loaded.key !== route.key) setLoaded({ key: route.key, lang, root: undefined });
    fetchRoot(route.key, lang).then(
      (r) => live && setLoaded({ key: route.key, lang, root: r }),
      () => live && setFailed({ key: route.key, lang }),
    );
    return () => {
      live = false;
    };
    // Only a new key or language needs data; `loaded` is read to skip the fetch when the data is already here.
  }, [route.key, lang]);

  const title = current === null ? text.title.rootNotFound : text.title.root(current ? current.root : route.key);
  useEffect(() => {
    document.title = title;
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
    if (revealPending.current !== hrefFor(route, lang)) {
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

  const failure = error && <p role="alert" className="text-red-700 dark:text-red-300">{text.root.failed}</p>;
  if (current === undefined) return failure || <p role="status">{text.loading}</p>;
  if (current === null) return <RootNotFound navigate={navigate} />;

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
    <DataLangProvider lang={loaded.lang}>
      <div className="space-y-6">
        {failure}
        <RootHeading root={root} />
        <RootNotes notes={root.notes} highlight={highlight} />
        <div className="space-y-6 md:grid md:grid-cols-2 md:items-start md:gap-6 md:space-y-0">
          <Menorah root={root} selected={verb ? { binyan: verb.binyan, slug: verb.slug } : null} onSelect={select} />
          <div ref={formsRef} className="min-w-0 scroll-mt-4">
            {verb ? (
              <VerbForms verb={verb} selected={form ? form.slot : null} onFormTap={tapForm} onFormClose={closeForm} notes={root.notes} radicals={root.radicals} />
            ) : route.binyan ? (
              <p className="text-stone-600 dark:text-stone-300">{text.root.verbNotHere}</p>
            ) : (
              <p className="text-stone-600 dark:text-stone-300">{text.root.tapVerb}</p>
            )}
          </div>
        </div>
        {/* A root from a Worker before words (inlined or fetched; an open tab can outlive a rollback) has none. */}
        <RootWords words={root.words ?? []} />
      </div>
    </DataLangProvider>
  );
}
