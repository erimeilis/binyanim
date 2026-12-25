import { personOf } from '@/content/endings';
import type { FormSlot } from '@/src/shared/types';

const GENDERS = ['m', 'f'] as const;
type Gender = (typeof GENDERS)[number] | 'none';
interface SlotPerson {
  person: 1 | 2 | 3 | null;
  number: 'sg' | 'pl' | null;
  gender: Gender;
}

export function parseSlotPerson(slot: FormSlot): SlotPerson {
  const code = personOf(slot) ?? '';
  const person = Number(code[0]);
  return {
    person: person === 1 || person === 2 || person === 3 ? person : null,
    number: ({ s: 'sg', p: 'pl' } as const)[code.at(-1) ?? ''] ?? null,
    gender: GENDERS.find((g) => code.includes(g)) ?? 'none',
  };
}

/**
 * Tint                       HSL hue   WCAG contrast (white / stone-100 / sky-100 / amber-100)
 * Indigo-violet #5b5fa8       236.88°    5.76 / 5.28 / 5.02 / 5.17
 * Rose #db4f72                344.8°     3.91 / 3.58 / 3.41 / 3.51 (18° from the root purple, far lighter and more saturated)
 * Warm grey #746861            22.11°    5.39 / 4.94 / 4.70 / 4.84
 * First-person halo #e7e0dc    21.82°    1.30 / 1.20 / 1.14 / 1.17
 * Warm grey against the halo is 4.13:1.
 * Root hues: #0072b2 201.57°, #b34f00 26.48°, #007c5b 164.03°, #b34481 327.03°.
 * Dark tints: indigo-violet #a9adf3, rose #ff91ac, warm grey #c6b7ad.
 * They pass 7.19:1, 7.15:1 and 7.79:1 respectively against stone-800.
 * The first-person halo has a #3e342f fill and #a4958c outline (5.24:1 against stone-800);
 * the warm grey figure has 6.20:1 against the fill.
 * Torso shape carries gender independently of tint.
 */
const TINT: Record<Gender, string> = {
  m: 'text-[#5b5fa8] dark:text-[#a9adf3]',
  f: 'text-[#db4f72] dark:text-[#ff91ac]',
  none: 'text-[#746861] dark:text-[#c6b7ad]',
};

const BODY: Record<Gender, string> = {
  m: 'M-4 17a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6h-8Z',
  f: 'M-2.5 15h5l2.5 8h-10Z',
  none: 'M0 15a4.5 4.5 0 0 1 4.5 4.5V21a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-1.5A4.5 4.5 0 0 1 0 15Z',
};

function Figure({ gender, x, y = 0 }: { gender: Gender; x: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy="10.5" r="3" />
      <path d={BODY[gender]} />
    </g>
  );
}

/** One figure, or two for the plural; the first person stands in a halo and the second is spoken to. */
function People({ person, number, gender }: SlotPerson) {
  const centred = number === 'pl' ? 10.5 : 14;
  const x = person === 2 ? 16 : centred;
  return (
    <>
      {person === 1 && <circle cx="14" cy="14" r="13" className="fill-[#e7e0dc] dark:fill-[#3e342f] dark:stroke-[#a4958c]" />}
      {person === 2 && <path d="M2.5 2h5a2 2 0 0 1 2 2v2.5l2 5L6.5 9h-4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />}
      {number === 'pl' && <Figure gender={gender} x={x + 7} y={-3} />}
      <Figure gender={gender} x={x} />
    </>
  );
}

/** Who a form or a noun is for; a dash where there is nobody (the infinitive). `size`: the classes that size it. */
export function PeopleIcon({ size, ...who }: SlotPerson & { size: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" className={`${size} shrink-0 ${TINT[who.gender]}`} fill="currentColor">
      {who.number === null ? <rect x="10" y="13" width="8" height="2" rx="1" /> : <People {...who} />}
    </svg>
  );
}

export default function PersonIcon({ slot }: { slot: FormSlot }) {
  return <PeopleIcon {...parseSlotPerson(slot)} size="size-7" />;
}
