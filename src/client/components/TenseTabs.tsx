import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { personLabel } from '../../../content/text';
import type { FormSlot, Tense } from '../../shared/types';
import { useText } from '../lang';
import PersonIcon, { parseSlotPerson } from './PersonIcon';

export const TENSES: readonly Tense[] = ['present', 'past', 'future', 'imperative', 'infinitive'];

export const tenseOf = (slot: FormSlot): Tense => slot.split('.')[0] as Tense;

/** The slots in display order as two columns, singular (with the infinitive) and plural; an empty column is left out. */
export function byNumber<T>(rows: readonly T[], slotOf: (row: T) => FormSlot): T[][] {
  const plural = (row: T) => parseSlotPerson(slotOf(row)).number === 'pl';
  return [rows.filter((r) => !plural(r)), rows.filter(plural)].filter((column) => column.length > 0);
}

/** A row's person cell content: the pictogram and the short label ("you (m. pl.)"); the tab already names the tense. */
export function PersonLabel({ slot }: { slot: FormSlot }) {
  const text = useText();
  return (
    <span className="who">
      <PersonIcon slot={slot} />
      {personLabel(text, slot)}
    </span>
  );
}

/**
 * WAI-ARIA tabs, one per tense in `tenses` (in TENSES order), with roving tabindex and
 * ArrowLeft/ArrowRight/Home/End, drawn as text on one thin line. Only the active panel's content is rendered.
 */
export default function TenseTabs({ tenses, active, onChoose, label, children }: {
  tenses: Tense[];
  active: Tense;
  onChoose: (tense: Tense) => void;
  label?: string;
  children: (tense: Tense) => ReactNode;
}) {
  const text = useText();
  const id = useId();
  const tabId = (tense: Tense) => `${id}-tab-${tense}`;
  const panelId = (tense: Tense) => `${id}-panel-${tense}`;
  const shown = TENSES.filter((t) => tenses.includes(t));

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
    const tense = shown[next];
    onChoose(tense);
    event.currentTarget.ownerDocument.getElementById(tabId(tense))?.focus();
  };

  return (
    <>
      <div role="tablist" aria-label={label ?? text.tenses} className="tabs">
        {shown.map((tense, index) => (
          <button
            key={tense}
            type="button"
            role="tab"
            id={tabId(tense)}
            aria-selected={tense === active}
            aria-controls={panelId(tense)}
            tabIndex={tense === active ? 0 : -1}
            onClick={() => onChoose(tense)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className="control"
          >
            {text.tenseTitle[tense]}
          </button>
        ))}
      </div>
      {/* One wrapper, so the hidden panels add no gaps under the shown one. */}
      <div>
        {shown.map((tense) => (
          <div
            key={tense}
            role="tabpanel"
            id={panelId(tense)}
            aria-labelledby={tabId(tense)}
            hidden={tense !== active}
            tabIndex={tense === active ? 0 : undefined}
          >
            {tense === active && children(tense)}
          </div>
        ))}
      </div>
    </>
  );
}
