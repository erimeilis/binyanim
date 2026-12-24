import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { fetchRoot } from '../api';
import type { Lang } from '../../shared/lang';
import { DataLangProvider, useLang, useText } from '../lang';
import Menorah, { type SelectedVerb } from '../components/Menorah';
import RootLetters from '../components/RootLetters';
import RootNotes from '../components/RootNotes';
import RootWords from '../components/RootWords';
import Link from '../components/Link';
import { REVEAL_EVENT, dropReveal, pendingReveal, scrollToTop, showOpenForm, showTop } from '../reveal';
import VerbForms from '../components/VerbForms';
import { hrefFor, type Navigate, type Route } from '../router';
import type { FormSlot, RootView } from '../../shared/types';
import { zoneOf } from '../components/menorahLayout';

type RootRoute = Extract<Route, { name: 'root' }>;

/** undefined = none yet, null = not found. */
type Loaded = { key: string; lang: Lang; root: RootView | null | undefined };

const sameKey = (a: string, b: string) => a.normalize('NFC') === b.normalize('NFC');

/** A root the site does not have: the header search is the way on, so no second search box here. */
export function RootNotFound({ navigate }: { navigate?: Navigate }) {
  const text = useText().root.missing;
  return (
    <div className="space-y-3">
      <h1 className="page-title">{text.heading}</h1>
      <p>
        {text.text}{' '}
        <Link to={{ name: 'roots', letter: null }} navigate={navigate} className="text-link">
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
    <header className="flex flex-wrap items-baseline gap-x-6">
      <h1 className="large-letters text-[2.75rem] leading-tight font-medium" dir="rtl" lang="he">
        {root.radicals.length > 0 ? <RootLetters radicals={root.radicals} /> : root.root}
      </h1>
      <p className="text-muted">
        {text.root.inBinyanim(filled)}
      </p>
    </header>
  );
}

/** One root: its menorah with the root's verbs, its letters, notes and the opened verb's forms (beside the menorah on a wide screen, else around it), and its words below. */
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

  // The whole page takes the colour of the chosen verb's zone: tabs, focus lines and the open form (--lit in styles.css).
  const zone = current && route.binyan && current.verbs.some((v) => v.binyan === route.binyan && v.slug === route.slug) ? zoneOf(route.binyan) : null;
  useLayoutEffect(() => {
    if (!zone) return;
    document.documentElement.dataset.zone = zone;
    return () => {
      delete document.documentElement.dataset.zone;
    };
  }, [zone]);

  // After a verb is picked, bring its forms into view: always on a narrow screen (they open below the menorah), beside
  // the menorah only when their top is off screen.
  const formsRef = useRef<HTMLDivElement>(null);
  const picked = useRef(false);
  useEffect(() => {
    if (!picked.current) return;
    picked.current = false;
    const panel = formsRef.current;
    if (!panel) return;
    if (window.matchMedia('(max-width: 75rem)').matches) scrollToTop(panel);
    else showTop(panel);
  }, [route.binyan, route.slug]);

  // Side by side, a tapped form's breakdown opens below both columns: bring it into view with its form.
  const tapped = useRef(false);
  useEffect(() => {
    if (!tapped.current) return;
    tapped.current = false;
    if (formsRef.current) showOpenForm(formsRef.current, 'breakdown');
  }, [route.form]);

  // A search asks to see its match: the opened form, or the verb panel when no form matched, scrolls into
  // view if it is off screen (the sticky header is accounted for by scroll-padding). Taps never send this.
  // The request waits while the root is still loading: it runs once the forms panel has rendered.
  const [, setRevealAsked] = useState(0);
  useEffect(() => {
    const ask = () => setRevealAsked((n) => n + 1);
    window.addEventListener(REVEAL_EVENT, ask);
    return () => window.removeEventListener(REVEAL_EVENT, ask);
  }, []);
  useEffect(() => {
    const asked = pendingReveal();
    if (asked === null) return;
    if (asked !== hrefFor(route, lang)) {
      dropReveal();
      return;
    }
    const panel = formsRef.current;
    if (!panel) return; // not rendered yet (data loading): stay pending
    dropReveal();
    requestAnimationFrame(() => {
      // The selection may have changed before this frame (a tap, Back): then the request is stale.
      if (window.location.pathname + window.location.search !== asked) return;
      if (showOpenForm(panel, 'form')) return;
      // No form matched: seeing the top of the panel is enough.
      showTop(panel);
    });
  });

  const failure = error && <p role="alert" className="text-danger">{text.root.failed}</p>;
  if (current === undefined) return failure || <p role="status">{text.loading}</p>;
  if (current === null) return <RootNotFound navigate={navigate} />;

  const root = current;
  // A root from a Worker before words (inlined or fetched; an open tab can outlive a rollback) has none.
  const words = root.words ?? [];
  const verb = route.binyan && route.slug ? root.verbs.find((v) => v.binyan === route.binyan && v.slug === route.slug) : undefined;
  const form = verb && route.form ? verb.forms.find((f) => f.slot === route.form) : undefined;
  const highlight = (form?.breakdown?.changes ?? []).flatMap((c) => (c.noteIndex === null ? [] : [c.noteIndex]));

  const select = (v: SelectedVerb) => {
    if (v.binyan === route.binyan && v.slug === route.slug && route.form === null) return;
    picked.current = v.binyan !== route.binyan || v.slug !== route.slug;
    navigate?.({ name: 'root', key: route.key, binyan: v.binyan, slug: v.slug, form: null }, { scroll: false });
  };
  const tapForm = (slot: FormSlot) => {
    tapped.current = route.form !== slot;
    navigate?.({ ...route, form: route.form === slot ? null : slot }, { replace: true, scroll: false });
  };
  const closeForm = () => navigate?.({ ...route, form: null }, { replace: true, scroll: false });

  return (
    <DataLangProvider lang={loaded.lang}>
      {failure}
      <div className={verb ? 'cols cols-open' : 'cols'}>
        <div className="lg:pt-4">
          <RootHeading root={root} />
          <RootNotes notes={root.notes} highlight={highlight} />
        </div>
        <Menorah root={root} selected={verb ? { binyan: verb.binyan, slug: verb.slug } : null} onSelect={select} />
        <div ref={formsRef} tabIndex={-1} className="forms-panel min-w-0">
          {verb ? (
            <VerbForms verb={verb} selected={form ? form.slot : null} onFormTap={tapForm} onFormClose={closeForm} notes={root.notes} radicals={root.radicals} />
          ) : (
            <p className="text-muted">{route.binyan ? text.root.verbNotHere : text.root.tapVerb}</p>
          )}
        </div>
      </div>
      <RootWords words={words} />
    </DataLangProvider>
  );
}
