import { Fragment, useId, useState, type KeyboardEvent } from 'react';
import { BINYANIM } from '../../../content/binyanim';
import { SLOT_LABEL, SLOTS } from '../../../content/endings';
import { plain } from '../../shared/hebrew';
import type { FormSlot, RootNote, Tense, VerbView } from '../../shared/types';
import { verbMeaning } from '../../shared/verbMeaning';
import BreakdownView from './BreakdownView';
import FormText from './FormText';
import PersonIcon from './PersonIcon';

const TENSES: { id: Tense; title: string }[] = [
  { id: 'present', title: 'Present' },
  { id: 'past', title: 'Past' },
  { id: 'future', title: 'Future' },
  { id: 'imperative', title: 'Imperative' },
  { id: 'infinitive', title: 'Infinitive' },
];

const SLOT_ORDER = new Map(SLOTS.map((s, i) => [s, i]));

const tenseOf = (slot: FormSlot): Tense => slot.split('.')[0] as Tense;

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

/** Every form of one verb, grouped into tense tabs; tapping a form opens its breakdown under its row. */
export default function VerbForms({ verb, selected, onFormTap, onFormClose, notes, radicals }: {
  verb: VerbView;
  selected: FormSlot | null;
  onFormTap?: (slot: FormSlot) => void;
  /** Close the open form (the user moved to another tense). */
  onFormClose?: () => void;
  notes: RootNote[];
  radicals?: string[];
}) {
  const info = BINYANIM.find((b) => b.id === verb.binyan)!;
  const forms = [...verb.forms].sort((a, b) => (SLOT_ORDER.get(a.slot) ?? 99) - (SLOT_ORDER.get(b.slot) ?? 99));
  const tenses = TENSES.map((tense) => ({
    ...tense,
    rows: forms.filter((f) => tenseOf(f.slot) === tense.id),
  })).filter((tense) => tense.rows.length > 0);
  const id = useId();
  const tabId = (tense: Tense) => `${id}-tab-${tense}`;
  const panelId = (tense: Tense) => `${id}-panel-${tense}`;
  const [tab, setTab] = useState<TabState>(() => tabFollowing(null, selected, verb.id));
  const current = tabFollowing(tab, selected, verb.id);
  if (current !== tab) setTab(current);
  const active = tenses.find((t) => t.id === current.chosen) ?? tenses[0];

  // Another tense hides the open form, so it closes: no breakdown or note highlight outlives its row.
  const choose = (chosen: Tense) => {
    setTab({ ...current, chosen });
    if (selected && tenseOf(selected) !== chosen) onFormClose?.();
  };
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    switch (event.key) {
      case 'ArrowLeft': next = (index - 1 + tenses.length) % tenses.length; break;
      case 'ArrowRight': next = (index + 1) % tenses.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tenses.length - 1; break;
      default: return;
    }
    event.preventDefault();
    const tense = tenses[next].id;
    choose(tense);
    event.currentTarget.ownerDocument.getElementById(tabId(tense))?.focus();
  };

  return (
    <section aria-label={`Forms of ${verb.lemma}`} className="space-y-4">
      <header className="space-y-1">
        <h2 className="flex flex-wrap items-baseline gap-x-3">
          <span className="text-3xl" dir="rtl" lang="he">
            {verb.lemma}
          </span>
          <span className="text-lg font-semibold">{info.name}</span>
        </h2>
        <p>{verbMeaning(verb)}</p>
        <p className="text-sm">
          <a href={verb.sourceUrl} target="_blank" rel="noopener" className="underline">
            Source: Pealim
          </a>
        </p>
      </header>
      <p className="text-sm text-stone-600 dark:text-stone-300">Tap a form to see how it is built.</p>
      {active && (
        <div role="tablist" aria-label="Tense" className="flex overflow-x-auto border-b border-stone-200 dark:border-stone-700">
          {tenses.map((tense, index) => (
            <button
              key={tense.id}
              type="button"
              role="tab"
              id={tabId(tense.id)}
              aria-selected={tense === active}
              aria-controls={panelId(tense.id)}
              tabIndex={tense === active ? 0 : -1}
              onClick={() => choose(tense.id)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={`min-h-11 shrink-0 cursor-pointer whitespace-nowrap border-b-2 px-2 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 ${
                tense === active ? 'border-stone-700 dark:border-stone-300 font-semibold text-stone-900 dark:text-stone-100' : 'border-transparent text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {tense.title}
            </button>
          ))}
        </div>
      )}
      {tenses.map((tense) => (
        <div
          key={tense.id}
          role="tabpanel"
          id={panelId(tense.id)}
          aria-labelledby={tabId(tense.id)}
          hidden={tense !== active}
          tabIndex={tense === active ? 0 : undefined}
        >
          {tense === active && (
            <table className="w-full border-collapse">
              <tbody>
                {tense.rows.map((f) => {
                  const open = f.slot === selected;
                  const everyday = f.everyday !== '' && f.everyday !== plain(f.form) ? f.everyday : null;
                  return (
                    <Fragment key={f.slot}>
                      <tr className="border-t border-stone-200 dark:border-stone-700">
                        <th scope="row" className="w-32 py-1 pr-2 text-left align-middle font-normal">
                          <span className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                            <PersonIcon slot={f.slot} />
                            {SLOT_LABEL[f.slot]?.split(' · ').at(-1)}
                          </span>
                        </th>
                        <td className="py-1">
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={() => onFormTap?.(f.slot)}
                            className={`flex min-h-11 w-full flex-col items-end rounded px-2 py-1 hover:bg-stone-100 dark:hover:bg-stone-800 ${open ? 'bg-stone-100 dark:bg-stone-800 ring-1 ring-stone-400 dark:ring-stone-500' : ''}`}
                          >
                            <FormText form={f} className="text-2xl" />
                            {everyday && (
                              <span dir="rtl" lang="he" className="text-sm text-stone-600 dark:text-stone-300">
                                {everyday}
                              </span>
                            )}
                            {f.breakdown && f.breakdown.changes.length > 0 && (
                              <span className="text-xs text-amber-800 dark:text-amber-300">root letter changes</span>
                            )}
                          </button>
                        </td>
                      </tr>
                      {open && (
                        <tr>
                          <td colSpan={2} className="pb-3">
                            <BreakdownView form={f} binyan={verb.binyan} slot={f.slot} notes={notes} radicals={radicals} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      ))}
    </section>
  );
}
