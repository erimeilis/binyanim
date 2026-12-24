import { Fragment, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { SLOTS } from '../../../content/endings';
import { plain } from '../../shared/hebrew';
import type { FormSlot, RootNote, Tense, VerbView } from '../../shared/types';
import VerbMeaning from './VerbMeaning';
import { useText } from '../lang';
import BreakdownView from './BreakdownView';
import FormText from './FormText';
import HebrewInText from './HebrewInText';
import { fitsView } from '../reveal';
import { useMedia } from '../useMedia';
import TenseTabs, { byNumber, PersonLabel, TENSES, tenseOf } from './TenseTabs';

/** When the forms stand in two columns: the same condition as .two-up in styles.css. */
export const TWO_COLUMNS = '(min-width: 56.3125rem) and (max-width: 75rem), (min-width: 106.3125rem)';

const SLOT_ORDER = new Map(SLOTS.map((s, i) => [s, i]));

/** The sentences of a comment, each for a row of its own. */
export const sentences = (comment: string): string[] => comment.split(/(?<=[.!?])\s+/);

/** The tense tab the user is on, and the open form and verb it was decided for. */
export interface TabState { chosen: Tense | null; selected: FormSlot | null; verbId: number }

/**
 * The tab state after the open form or the verb changed (the same object when nothing did):
 * an opened form brings its tense forward, closing a form keeps the tense it was in,
 * and another verb starts on its form's tense or, with none open, on the first tab.
 */
export function tabFollowing(prev: TabState | null, selected: FormSlot | null, verbId: number): TabState {
  if (prev && prev.selected === selected && prev.verbId === verbId) return prev;
  const sameVerb = prev !== null && prev.verbId === verbId;
  const chosen = selected ? tenseOf(selected) : sameVerb ? prev.chosen : null;
  return { chosen, selected, verbId };
}

/**
 * Every form of one verb, grouped into tense tabs: who, the printed form with its points, and the same word as people
 * write it by hand. Tapping a form opens its breakdown: under it in one column, under both columns side by side. It
 * stands there in the document too, so the keyboard goes through everything in the order it is seen.
 */
export default function VerbForms({ verb, selected, onFormTap, onFormClose, notes, radicals }: {
  verb: VerbView;
  selected: FormSlot | null;
  onFormTap?: (slot: FormSlot) => void;
  /** Close the open form (the user moved to another tense). */
  onFormClose?: () => void;
  notes: RootNote[];
  radicals?: string[];
}) {
  const text = useText();
  const breakdownId = useId();
  const twoColumns = useMedia(TWO_COLUMNS);
  const forms = [...verb.forms].sort((a, b) => (SLOT_ORDER.get(a.slot) ?? 99) - (SLOT_ORDER.get(b.slot) ?? 99));
  const tenses = TENSES.map((tense) => ({
    id: tense,
    rows: forms.filter((f) => tenseOf(f.slot) === tense),
  })).filter((tense) => tense.rows.length > 0);
  const [tab, setTab] = useState<TabState>(() => tabFollowing(null, selected, verb.id));
  const current = tabFollowing(tab, selected, verb.id);
  if (current !== tab) setTab(current);
  const active = tenses.find((t) => t.id === current.chosen) ?? tenses[0];

  // Another tense hides the open form, so it closes: no breakdown or note highlight outlives its row.
  const choose = (chosen: Tense) => {
    setTab({ ...current, chosen });
    if (selected && tenseOf(selected) !== chosen) onFormClose?.();
  };

  const columns = active ? byNumber(active.rows, (f) => f.slot) : [];
  const place = (row: number, col: number) => ({ '--row': row, '--col': col }) as CSSProperties;
  const belowAll = place(Math.max(0, ...columns.map((c) => c.length)) + 1, 1);
  const openForm = active?.rows.find((f) => f.slot === selected);
  const rows = columns.flatMap((column, col) => column.map((form, row) => ({ form, style: place(row + 1, col + 1) })));
  // The breakdown names its form when the form's own row cannot be on screen with it: exactly when a tap would scroll
  // the row away (showOpenForm in reveal.ts). Its own height does not count, or it would switch itself on and off.
  const opened = useRef<HTMLLIElement>(null);
  const openSlot = openForm?.slot;
  useLayoutEffect(() => {
    const el = opened.current;
    const row = el?.parentElement?.querySelector('[aria-expanded="true"]');
    if (!el || !row) return;
    const measure = () => {
      const name = el.querySelector<HTMLElement>('.opened-form')?.offsetHeight ?? 0;
      el.toggleAttribute('data-apart', !fitsView(el.getBoundingClientRect().bottom - name - row.getBoundingClientRect().top));
    };
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      resized.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [openSlot, verb.id, twoColumns]);
  const items = rows.map(({ form: f, style }) => {
    const open = f === openForm;
    return (
      <li key={f.slot} data-place style={style}>
        <button type="button" aria-expanded={open} aria-controls={open ? breakdownId : undefined} onClick={() => onFormTap?.(f.slot)} className="form">
          <PersonLabel slot={f.slot} />
          <span>
            <FormText form={f} className="print" />
            {f.breakdown && f.breakdown.changes.length > 0 && (
              <span className="block text-[0.8125rem] leading-tight text-muted">{text.verb.changes}</span>
            )}
          </span>
          <span dir="rtl" lang="he" className="hand">
            {f.everyday || plain(f.form)}
          </span>
        </button>
      </li>
    );
  });
  if (openForm) {
    // In two columns it comes after every form, not right after its own: that is where it is seen, and focus must not
    // jump down the page and back up. It is one keyed item of the same list in both layouts, so a change of layout moves
    // it, and React puts keyboard focus back on the moved element when it commits.
    const at = twoColumns ? rows.length : rows.findIndex((r) => r.form === openForm) + 1;
    items.splice(at, 0, (
      <li key={`breakdown ${openForm.slot}`} ref={opened} id={breakdownId} tabIndex={-1} className="opened" style={belowAll}>
        {/* Shown only while the row and the breakdown do not fit on screen together (data-apart). */}
        <p className="opened-form">
          <PersonLabel slot={openForm.slot} />
          <FormText form={openForm} />
        </p>
        <BreakdownView form={openForm} binyan={verb.binyan} slot={openForm.slot} notes={notes} radicals={radicals} />
      </li>
    ));
  }

  return (
    <section aria-label={text.verb.formsOf(verb.lemma)} className="space-y-4">
      <header className="verb-head">
        <div className="verb-name">
          <h2 className="flex flex-row-reverse flex-wrap items-baseline gap-x-5">
            <span className="text-[2rem] leading-tight" dir="rtl" lang="he">
              {verb.lemma}
            </span>
            <span className="font-medium">{text.binyan[verb.binyan].name}</span>
          </h2>
          <VerbMeaning verb={verb} className="text-muted" />
          <a href={verb.sourceUrl} target="_blank" rel="noopener" className="text-link text-sm text-muted">
            {text.verb.source}
          </a>
        </div>
        {verb.comment && (
          <p className="verb-comment space-y-1 text-muted">
            {sentences(verb.comment).map((sentence, i) => (
              <Fragment key={i}>
                {i > 0 && ' '}
                <span className="block"><HebrewInText text={sentence} /></span>
              </Fragment>
            ))}
          </p>
        )}
      </header>
      {active && (
        <TenseTabs tenses={tenses.map((t) => t.id)} active={active.id} onChoose={choose}>
          {() => (
            <ul className="two-up pt-3">
              {items}
              {!openForm && (
                <li className="opened pt-6 text-muted" style={belowAll}>
                  {text.verb.tapForm}
                </li>
              )}
            </ul>
          )}
        </TenseTabs>
      )}
    </section>
  );
}
