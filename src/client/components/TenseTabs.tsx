import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { SLOT_LABEL } from '../../../content/endings';
import type { FormSlot, Tense } from '../../shared/types';
import PersonIcon from './PersonIcon';

export const TENSES: { id: Tense; title: string }[] = [
  { id: 'present', title: 'Present' },
  { id: 'past', title: 'Past' },
  { id: 'future', title: 'Future' },
  { id: 'imperative', title: 'Imperative' },
  { id: 'infinitive', title: 'Infinitive' },
];

export const tenseOf = (slot: FormSlot): Tense => slot.split('.')[0] as Tense;

/** A row's person cell content: the pictogram and the short label ("you (m. pl.)"); the tab already names the tense. */
export function PersonLabel({ slot }: { slot: FormSlot }) {
  return (
    <span className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
      <PersonIcon slot={slot} />
      {SLOT_LABEL[slot]?.split(' · ').at(-1)}
    </span>
  );
}

/**
 * WAI-ARIA tabs, one per tense in `tenses` (in TENSES order), with roving tabindex and
 * ArrowLeft/ArrowRight/Home/End. Only the active panel's content is rendered.
 */
export default function TenseTabs({ tenses, active, onChoose, label = 'Tense', children }: {
  tenses: Tense[];
  active: Tense;
  onChoose: (tense: Tense) => void;
  label?: string;
  children: (tense: Tense) => ReactNode;
}) {
  const id = useId();
  const tabId = (tense: Tense) => `${id}-tab-${tense}`;
  const panelId = (tense: Tense) => `${id}-panel-${tense}`;
  const shown = TENSES.filter((t) => tenses.includes(t.id));

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    switch (event.key) {
      case 'ArrowLeft': next = (index - 1 + shown.length) % shown.length; break;
      case 'ArrowRight': next = (index + 1) % shown.length; break;
      case 'Home': next = 0; break;
      case 'End': next = shown.length - 1; break;
      default: return;
    }
    event.preventDefault();
    const tense = shown[next].id;
    onChoose(tense);
    event.currentTarget.ownerDocument.getElementById(tabId(tense))?.focus();
  };

  return (
    <>
      <div role="tablist" aria-label={label} className="flex overflow-x-auto border-b border-stone-200 dark:border-stone-700">
        {shown.map((tense, index) => (
          <button
            key={tense.id}
            type="button"
            role="tab"
            id={tabId(tense.id)}
            aria-selected={tense.id === active}
            aria-controls={panelId(tense.id)}
            tabIndex={tense.id === active ? 0 : -1}
            onClick={() => onChoose(tense.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={`min-h-11 shrink-0 cursor-pointer whitespace-nowrap border-b-2 px-2 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 ${
              tense.id === active ? 'border-stone-700 dark:border-stone-300 font-semibold text-stone-900 dark:text-stone-100' : 'border-transparent text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            {tense.title}
          </button>
        ))}
      </div>
      {shown.map((tense) => (
        <div
          key={tense.id}
          role="tabpanel"
          id={panelId(tense.id)}
          aria-labelledby={tabId(tense.id)}
          hidden={tense.id !== active}
          tabIndex={tense.id === active ? 0 : undefined}
        >
          {tense.id === active && children(tense.id)}
        </div>
      ))}
    </>
  );
}
