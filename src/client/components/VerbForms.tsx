import { Fragment, useState } from 'react';
import { BINYANIM } from '../../../content/binyanim';
import { SLOTS } from '../../../content/endings';
import { plain } from '../../shared/hebrew';
import type { FormSlot, RootNote, Tense, VerbView } from '../../shared/types';
import { verbMeaning } from '../../shared/verbMeaning';
import BreakdownView from './BreakdownView';
import FormText from './FormText';
import TenseTabs, { PersonLabel, TENSES, tenseOf } from './TenseTabs';

const SLOT_ORDER = new Map(SLOTS.map((s, i) => [s, i]));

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
  const [tab, setTab] = useState<TabState>(() => tabFollowing(null, selected, verb.id));
  const current = tabFollowing(tab, selected, verb.id);
  if (current !== tab) setTab(current);
  const active = tenses.find((t) => t.id === current.chosen) ?? tenses[0];

  // Another tense hides the open form, so it closes: no breakdown or note highlight outlives its row.
  const choose = (chosen: Tense) => {
    setTab({ ...current, chosen });
    if (selected && tenseOf(selected) !== chosen) onFormClose?.();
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
        <TenseTabs tenses={tenses.map((t) => t.id)} active={active.id} onChoose={choose}>
          {() => (
            <table className="w-full border-collapse">
              <tbody>
                {active.rows.map((f) => {
                  const open = f.slot === selected;
                  const everyday = f.everyday !== '' && f.everyday !== plain(f.form) ? f.everyday : null;
                  return (
                    <Fragment key={f.slot}>
                      <tr className="border-t border-stone-200 dark:border-stone-700">
                        <th scope="row" className="w-32 py-1 pr-2 text-left align-middle font-normal">
                          <PersonLabel slot={f.slot} />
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
        </TenseTabs>
      )}
    </section>
  );
}
