import { useState } from 'react';
import { ENDINGS, SLOTS } from '../../../content/endings';
import type { Tense } from '../../shared/types';
import { useText } from '../lang';
import TenseTabs, { PersonLabel, TENSES, tenseOf } from './TenseTabs';

const show = (xs: string[]) => xs.filter((x) => x !== '').join(' / ') || '—';

/** The prefix and suffix each slot adds around the binyan's template, one tense tab at a time. */
export default function EndingsTable() {
  const text = useText().endings;
  const [active, setActive] = useState<Tense>('present');
  return (
    <section aria-labelledby="endings-title" className="space-y-2 text-sm">
      <h2 id="endings-title" className="font-semibold">
        {text.heading}
      </h2>
      <TenseTabs tenses={[...TENSES]} active={active} onChoose={setActive}>
        {(tense) => (
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-stone-300 text-left dark:border-stone-600">
                <th className="py-1 pr-2 font-medium">{text.person}</th>
                <th className="px-2 font-medium">{text.prefix}</th>
                <th className="px-2 font-medium">{text.suffix}</th>
              </tr>
            </thead>
            <tbody>
              {SLOTS.filter((slot) => tenseOf(slot) === tense).map((slot) => (
                <tr key={slot} className="border-b border-stone-100 dark:border-stone-800">
                  <th scope="row" className="py-1 pr-2 text-left font-normal">
                    <PersonLabel slot={slot} />
                  </th>
                  <td className="px-2 text-lg" dir="rtl" lang="he">
                    {show(ENDINGS[slot].prefix)}
                  </td>
                  <td className="px-2 text-lg" dir="rtl" lang="he">
                    {show(ENDINGS[slot].suffix)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TenseTabs>
    </section>
  );
}
