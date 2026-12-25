import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import type { FormView, RootNote, VerbView } from '@/src/shared/types';
import { fitsView } from '@/src/client/reveal';
import BreakdownView from './BreakdownView';
import FormText from './FormText';
import { PersonLabel } from './TenseTabs';

/**
 * The breakdown names its form when the form's own row cannot be on screen with it: exactly when a tap would scroll
 * the row away (showOpenForm in reveal.ts). The name's own height does not count, or it would switch itself on and off.
 */
function nameWhenApart(el: HTMLElement, row: Element): void {
  const name = el.querySelector<HTMLElement>('.opened-form')?.offsetHeight ?? 0;
  el.toggleAttribute('data-apart', !fitsView(el.getBoundingClientRect().bottom - name - row.getBoundingClientRect().top));
}

/** The breakdown of the open form, an item of the list of forms. */
export default function OpenedForm({ id, form, verb, notes, radicals, twoColumns, style }: {
  id: string;
  form: FormView;
  verb: VerbView;
  notes: RootNote[];
  radicals?: string[];
  twoColumns: boolean;
  style: CSSProperties;
}) {
  const item = useRef<HTMLLIElement>(null);
  useLayoutEffect(() => {
    const el = item.current;
    const row = el?.parentElement?.querySelector('[aria-expanded="true"]');
    if (!el || !row) return;
    const measure = () => nameWhenApart(el, row);
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      resized.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [form.slot, verb.id, twoColumns]);

  return (
    <li ref={item} id={id} tabIndex={-1} className="opened" style={style}>
      {/* Shown only while the row and the breakdown do not fit on screen together (data-apart). */}
      <p className="opened-form">
        <PersonLabel slot={form.slot} />
        <FormText form={form} />
      </p>
      <BreakdownView form={form} binyan={verb.binyan} slot={form.slot} notes={notes} radicals={radicals} />
    </li>
  );
}
