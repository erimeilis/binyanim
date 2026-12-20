import { ENDINGS, SLOTS, SLOT_LABEL } from '../../../content/endings';

const show = (xs: string[]) => xs.filter((x) => x !== '').join(' / ') || '—';

/** The prefix and suffix each slot adds around the binyan's template. */
export default function EndingsTable() {
  return (
    <table className="w-full border-collapse text-sm">
      <caption className="pb-2 text-left font-semibold">Endings by tense and person</caption>
      <thead>
        <tr className="border-b border-stone-300 dark:border-stone-600 text-left">
          <th className="py-1 pr-2 font-medium">Form</th>
          <th className="px-2 font-medium">Prefix</th>
          <th className="px-2 font-medium">Suffix</th>
        </tr>
      </thead>
      <tbody>
        {SLOTS.map((slot) => (
          <tr key={slot} className="border-b border-stone-100 dark:border-stone-800">
            <td className="py-1 pr-2">{SLOT_LABEL[slot]}</td>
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
  );
}
