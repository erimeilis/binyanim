import { useState } from 'react';
import { endingOf, SLOTS, tenseOf } from '@/content/endings';
import type { Tense } from '@/src/shared/types';
import { useText } from '@/src/client/lang';
import TenseTabs, { byNumber, PersonLabel, TENSES } from './TenseTabs';

const show = (xs: string[]) => xs.filter((x) => x !== '').join(' / ') || '—';

/** The prefix and suffix each slot adds around the binyan's template, one tense tab at a time. */
export default function EndingsTable() {
  const text = useText().endings;
  const [active, setActive] = useState<Tense>('present');
  return (
    <section aria-labelledby="endings-title" className="space-y-4">
      <h2 id="endings-title" className="section-title">
        {text.heading}
      </h2>
      <TenseTabs tenses={TENSES} active={active} onChoose={setActive}>
        {(tense) => (
          <div className="two-up">
            {byNumber(SLOTS.filter((slot) => tenseOf(slot) === tense), (slot) => slot).map((slots) => (
              <table key={slots[0]} className="endings">
                <thead className="text-[0.8125rem] text-muted">
                  <tr>
                    <th scope="col">{text.person}</th>
                    <th scope="col">{text.prefix}</th>
                    <th scope="col">{text.suffix}</th>
                  </tr>
                </thead>
                <tbody>
                  {slots.map((slot) => (
                    <tr key={slot}>
                      <th scope="row">
                        <PersonLabel slot={slot} />
                      </th>
                      <td className="text-xl">
                        <bdi dir="rtl" lang="he">{show(endingOf(slot).prefix)}</bdi>
                      </td>
                      <td className="text-xl">
                        <bdi dir="rtl" lang="he">{show(endingOf(slot).suffix)}</bdi>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          </div>
        )}
      </TenseTabs>
    </section>
  );
}
