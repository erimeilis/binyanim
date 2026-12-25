import { useId, useState, type CSSProperties } from 'react';
import { compareSlots, tenseOf } from '@/content/endings';
import { plain } from '@/src/shared/hebrew';
import type { FormSlot, FormView, RootNote, Tense, VerbView } from '@/src/shared/types';
import { useText } from '@/src/client/lang';
import { useMedia } from '@/src/client/useMedia';
import FormText from './FormText';
import OpenedForm from './OpenedForm';
import TenseTabs, { byNumber, PersonLabel, TENSES } from './TenseTabs';
import VerbHead from './VerbHead';

/** When the forms stand in two columns: the same condition as .two-up in styles.css. */
export const TWO_COLUMNS = '(min-width: 56.3125rem) and (max-width: 75rem), (min-width: 106.3125rem)';

/** The tense tab the user is on, and the open form and verb it was decided for. */
export interface TabState { chosen: Tense | null; selected: FormSlot | null; verbId: number }

/**
 * The tab state after the open form or the verb changed (the same object when nothing did):
 * an opened form brings its tense forward, closing a form keeps the tense it was in,
 * and another verb starts on its form's tense or, with none open, on the first tab.
 */
export function tabFollowing(prev: TabState | null, selected: FormSlot | null, verbId: number): TabState {
  if (prev && prev.selected === selected && prev.verbId === verbId) return prev;
  const kept = prev?.verbId === verbId ? prev.chosen : null;
  return { chosen: selected ? tenseOf(selected) : kept, selected, verbId };
}

/** One form: who, the printed form with its points, and the same word as people write it by hand. `opens`: the id of its breakdown while open. */
function FormRow({ form, opens, onTap, style }: { form: FormView; opens?: string; onTap: () => void; style: CSSProperties }) {
  const text = useText();
  return (
    <li data-place style={style}>
      <button type="button" aria-expanded={opens !== undefined} aria-controls={opens} onClick={onTap} className="form">
        <PersonLabel slot={form.slot} />
        <span>
          <FormText form={form} className="print" />
          {!!form.breakdown?.changes.length && <span className="block text-[0.8125rem] leading-tight text-muted">{text.verb.changes}</span>}
        </span>
        <span dir="rtl" lang="he" className="hand">
          {form.everyday || plain(form.form)}
        </span>
      </button>
    </li>
  );
}

const place = (row: number, col: number) => ({ '--row': row, '--col': col }) as CSSProperties;

/**
 * Every form of one verb, grouped into tense tabs. Tapping a form opens its breakdown: under it in one column, under
 * both columns side by side. It stands there in the document too, so the keyboard goes through everything in the order
 * it is seen.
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
  const [tab, setTab] = useState<TabState>(() => tabFollowing(null, selected, verb.id));
  const current = tabFollowing(tab, selected, verb.id);
  if (current !== tab) setTab(current);

  const formsOf = Map.groupBy(verb.forms.toSorted((a, b) => compareSlots(a.slot, b.slot)), (f) => tenseOf(f.slot));
  const tenses = TENSES.filter((tense) => formsOf.has(tense));
  const active = tenses.find((tense) => tense === current.chosen) ?? tenses[0];

  // Another tense hides the open form, so it closes: no breakdown or note highlight outlives its row.
  const choose = (chosen: Tense) => {
    setTab({ ...current, chosen });
    if (selected && tenseOf(selected) !== chosen) onFormClose?.();
  };

  const columns = byNumber((active && formsOf.get(active)) ?? [], (f) => f.slot);
  const rows = columns.flatMap((column, col) => column.map((form, row) => ({ form, style: place(row + 1, col + 1) })));
  const belowAll = place(Math.max(0, ...columns.map((c) => c.length)) + 1, 1);
  const opened = rows.findIndex(({ form }) => form.slot === selected);
  const openForm = rows[opened]?.form;
  const items = rows.map(({ form, style }) => (
    <FormRow key={form.slot} form={form} opens={form === openForm ? breakdownId : undefined} onTap={() => onFormTap?.(form.slot)} style={style} />
  ));
  if (openForm) {
    // In two columns it comes after every form, not right after its own: that is where it is seen, and focus must not
    // jump down the page and back up. It is one keyed item of the same list in both layouts, so a change of layout moves
    // it, and React puts keyboard focus back on the moved element when it commits.
    items.splice(twoColumns ? rows.length : opened + 1, 0, (
      <OpenedForm key={`breakdown ${openForm.slot}`} id={breakdownId} form={openForm} verb={verb} notes={notes} radicals={radicals} twoColumns={twoColumns} style={belowAll} />
    ));
  }

  return (
    <section aria-label={text.verb.formsOf(verb.lemma)} className="space-y-4">
      <VerbHead verb={verb} />
      {active && (
        <TenseTabs tenses={tenses} active={active} onChoose={choose}>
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
