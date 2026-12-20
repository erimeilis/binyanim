import { Fragment } from 'react';
import { BINYANIM } from '../../../content/binyanim';
import { SLOT_LABEL, SLOTS } from '../../../content/endings';
import { plain } from '../../shared/hebrew';
import type { FormSlot, RootNote, Tense, VerbView } from '../../shared/types';
import { verbMeaning } from '../../shared/verbMeaning';
import BreakdownView from './BreakdownView';
import FormText from './FormText';

const TENSES: { id: Tense; title: string }[] = [
  { id: 'present', title: 'Present' },
  { id: 'past', title: 'Past' },
  { id: 'future', title: 'Future' },
  { id: 'imperative', title: 'Imperative' },
  { id: 'infinitive', title: 'Infinitive' },
];

const SLOT_ORDER = new Map(SLOTS.map((s, i) => [s, i]));

/** Every form of one verb, one table per tense; tapping a form opens its breakdown under its row. */
export default function VerbForms({ verb, selected, onFormTap, notes, radicals }: {
  verb: VerbView;
  selected: FormSlot | null;
  onFormTap?: (slot: FormSlot) => void;
  notes: RootNote[];
  radicals?: string[];
}) {
  const info = BINYANIM.find((b) => b.id === verb.binyan)!;
  const forms = [...verb.forms].sort((a, b) => (SLOT_ORDER.get(a.slot) ?? 99) - (SLOT_ORDER.get(b.slot) ?? 99));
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
      <p className="text-sm text-stone-600">Tap a form to see how it is built.</p>
      {TENSES.map((t) => {
        const rows = forms.filter((f) => f.slot.split('.')[0] === t.id);
        if (rows.length === 0) return null;
        return (
          <table key={t.id} className="w-full border-collapse">
            <caption className="pb-1 text-left font-semibold">{t.title}</caption>
            <tbody>
              {rows.map((f) => {
                const open = f.slot === selected;
                const everyday = f.everyday !== '' && f.everyday !== plain(f.form) ? f.everyday : null;
                return (
                  <Fragment key={f.slot}>
                    <tr className="border-t border-stone-200">
                      <th scope="row" className="w-32 py-1 pr-2 text-left align-middle text-sm font-normal text-stone-600">
                        {SLOT_LABEL[f.slot]}
                      </th>
                      <td className="py-1">
                        <button
                          type="button"
                          aria-expanded={open}
                          onClick={() => onFormTap?.(f.slot)}
                          className={`flex min-h-11 w-full flex-col items-end rounded px-2 py-1 hover:bg-stone-100 ${open ? 'bg-stone-100 ring-1 ring-stone-400' : ''}`}
                        >
                          <FormText form={f} className="text-2xl" />
                          {everyday && (
                            <span dir="rtl" lang="he" className="text-sm text-stone-600">
                              {everyday}
                            </span>
                          )}
                          {f.breakdown && f.breakdown.changes.length > 0 && (
                            <span className="text-xs text-amber-800">root letter changes</span>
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
        );
      })}
    </section>
  );
}
