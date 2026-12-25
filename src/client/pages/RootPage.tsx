import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { fetchRoot } from '@/src/client/api';
import { DataLangProvider, useLang, useText } from '@/src/client/lang';
import Menorah, { type SelectedVerb } from '@/src/client/components/diagrams/Menorah';
import RootLetters from '@/src/client/components/root/RootLetters';
import RootNotes from '@/src/client/components/root/RootNotes';
import RootWords from '@/src/client/components/root/RootWords';
import Link from '@/src/client/components/common/Link';
import { scrollToTop, showOpenForm, showTop } from '@/src/client/reveal';
import VerbForms from '@/src/client/components/verb/VerbForms';
import { nfc } from '@/src/shared/hebrew';
import type { RootRoute } from '@/src/shared/route';
import type { Navigate, Reveal } from '@/src/client/router';
import { useLoaded } from '@/src/client/useLoaded';
import { usePageTitle } from '@/src/client/usePageTitle';
import type { FormSlot, RootView, VerbView } from '@/src/shared/types';
import { zoneOf, type Zone } from '@/src/client/components/diagrams/menorahLayout';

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
    <>
      <h1 className="large-letters text-[2.75rem] leading-tight font-medium" dir="rtl" lang="he">
        {root.radicals.length > 0 ? <RootLetters radicals={root.radicals} /> : root.root}
      </h1>
      <p className="text-muted">{text.root.inBinyanim(filled)}</p>
    </>
  );
}

/** While on the page, all of it takes the colour of a zone: tabs, focus lines and the open form (--lit in styles.css). */
function usePageZone(zone: Zone | null): void {
  useLayoutEffect(() => {
    if (!zone) return;
    document.documentElement.dataset.zone = zone;
    return () => {
      delete document.documentElement.dataset.zone;
    };
  }, [zone]);
}

/** Brings a search's match into view if it is off screen (the sticky header is accounted for by scroll-padding). */
function useReveal(panel: RefObject<HTMLElement | null>, reveal: Reveal | null): void {
  useEffect(() => {
    if (!reveal) return;
    const frame = requestAnimationFrame(() => {
      // When no form matched, seeing the top of the panel is enough.
      if (panel.current && !showOpenForm(panel.current, 'form')) showTop(panel.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [panel, reveal]);
}

/** Where the forms open below the menorah instead of beside it. */
const NARROW = '(max-width: 75rem)';

/** The root's menorah, letters, notes and the opened verb's forms: beside the menorah on a wide screen, else around it. */
function RootVerbs({ root, route, verb, reveal, navigate }: {
  root: RootView;
  route: RootRoute;
  verb: VerbView | undefined;
  reveal: Reveal | null;
  navigate?: Navigate;
}) {
  const text = useText().root;
  const formsRef = useRef<HTMLDivElement>(null);
  useReveal(formsRef, reveal);
  const form = verb?.forms.find((f) => f.slot === route.form);
  const hint = route.binyan ? text.verbNotHere : text.tapVerb;
  const highlight = form?.breakdown?.changes.map((c) => c.noteIndex).filter((i) => i !== null) ?? [];

  /** Goes to a selection on this root and gives the forms panel as it shows it, to scroll to. */
  const show = (to: Pick<RootRoute, 'binyan' | 'slug' | 'form'>, replace: boolean): HTMLDivElement | null => {
    flushSync(() => navigate?.({ ...route, ...to }, { replace, scroll: false }));
    return formsRef.current;
  };
  const select = ({ binyan, slug }: SelectedVerb) => {
    const sameVerb = binyan === route.binyan && slug === route.slug;
    if (sameVerb && route.form === null) return;
    const panel = show({ binyan, slug, form: null }, false);
    if (sameVerb || !panel) return;
    // Always on a narrow screen, beside the menorah only when their top is off screen.
    if (window.matchMedia(NARROW).matches) scrollToTop(panel);
    else showTop(panel);
  };
  const tapForm = (slot: FormSlot) => {
    const opens = route.form !== slot;
    const panel = show({ ...route, form: opens ? slot : null }, true);
    // Side by side, a tapped form's breakdown opens below both columns: bring it into view with its form.
    if (opens && panel) showOpenForm(panel, 'breakdown');
  };
  const closeForm = () => navigate?.({ ...route, form: null }, { replace: true, scroll: false });

  return (
    <div className={verb ? 'cols cols-open' : 'cols'}>
      <div className="root-head lg:pt-4">
        <RootHeading root={root} />
        <RootNotes notes={root.notes} highlight={highlight} />
      </div>
      <Menorah root={root} selected={verb ? { binyan: verb.binyan, slug: verb.slug } : null} onSelect={select} />
      <div ref={formsRef} tabIndex={-1} className="forms-panel min-w-0">
        {verb ? (
          <VerbForms verb={verb} selected={form?.slot ?? null} onFormTap={tapForm} onFormClose={closeForm} notes={root.notes} radicals={root.radicals} />
        ) : (
          <p className="text-muted">{hint}</p>
        )}
      </div>
    </div>
  );
}

/** One root: its verbs, and its words below. */
export default function RootPage({ route, initial, reveal = null, navigate }: {
  route: RootRoute;
  /** The root's data when it is already at hand (inlined by the Worker); otherwise it is fetched. */
  initial?: RootView;
  reveal?: Reveal | null;
  navigate?: Navigate;
}) {
  const lang = useLang();
  const text = useText();
  const atHand = initial && nfc(initial.key) === nfc(route.key) && (initial.lang ?? 'en') === lang;
  const { data: root, lang: dataLang, failed } = useLoaded({
    item: route.key,
    lang,
    load: () => fetchRoot(route.key, lang),
    known: atHand ? initial : undefined,
  });
  usePageTitle(root === null ? text.title.rootNotFound : text.title.root(root?.root ?? route.key));
  const verb = root?.verbs.find((v) => v.binyan === route.binyan && v.slug === route.slug);
  usePageZone(verb ? zoneOf(verb.binyan) : null);

  const failure = failed && <p role="alert" className="text-danger">{text.root.failed}</p>;
  if (root === undefined) return failure || <output className="block">{text.loading}</output>;
  if (root === null) return <RootNotFound navigate={navigate} />;
  return (
    <DataLangProvider lang={dataLang}>
      {failure}
      <RootVerbs root={root} route={route} verb={verb} reveal={reveal} navigate={navigate} />
      {/* A root from a Worker before words (inlined or fetched; an open tab can outlive a rollback) has none. */}
      <RootWords words={root.words ?? []} navigate={navigate} />
    </DataLangProvider>
  );
}
