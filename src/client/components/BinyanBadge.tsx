import { isProductive } from '../../shared/productive';
import { useText } from '../lang';

/**
 * The badge warms with the count, 1 → 7: neutral grey, then yellow, amber, orange, red. Productive counts (4 or more)
 * also tint the disc, deeper as the count grows. Whole class names, so Tailwind keeps them.
 */
export const WARMTH: readonly { arc: string; disc: string }[] = [
  { arc: 'stroke-stone-400 dark:stroke-stone-500', disc: 'fill-transparent' },
  { arc: 'stroke-yellow-400 dark:stroke-yellow-500', disc: 'fill-transparent' },
  { arc: 'stroke-amber-400 dark:stroke-amber-400', disc: 'fill-transparent' },
  { arc: 'stroke-amber-500 dark:stroke-amber-400', disc: 'fill-amber-50 dark:fill-amber-950/60' },
  { arc: 'stroke-orange-500 dark:stroke-orange-400', disc: 'fill-orange-100 dark:fill-orange-950/70' },
  { arc: 'stroke-orange-600 dark:stroke-orange-500', disc: 'fill-orange-200 dark:fill-orange-950' },
  { arc: 'stroke-red-600 dark:stroke-red-500', disc: 'fill-red-200 dark:fill-red-950' },
];

const R = 15;
const CIRCUMFERENCE = 2 * Math.PI * R;

/**
 * In how many of the seven binyanim a root appears: a ring that fills n/7 of the way round, with the count as a
 * diagonal fraction (like ⅙) inside. Productive roots get a tinted disc and an amber arc; others a neutral arc.
 * Amber and stone stay clear of the four root-letter hues (blue, vermillion, green, purple).
 */
export default function BinyanBadge({ count }: { count: number }) {
  const text = useText();
  const productive = isProductive(count);
  const step = Math.min(Math.max(Math.round(count), 1), 7) - 1;
  const arc = (CIRCUMFERENCE * Math.min(Math.max(count, 0), 7)) / 7;
  return (
    <svg
      role="img"
      aria-label={text.roots.badge(count, productive)}
      viewBox="0 0 36 36"
      className="size-9 shrink-0"
    >
      <circle
        cx="18"
        cy="18"
        r={R}
        strokeWidth="3"
        className={`stroke-stone-200 dark:stroke-stone-700 ${WARMTH[step].disc}`}
      />
      <circle
        cx="18"
        cy="18"
        r={R}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${arc} ${CIRCUMFERENCE}`}
        transform="rotate(-90 18 18)"
        className={WARMTH[step].arc}
      />
      <g className="fill-stone-900 dark:fill-stone-100" fontFamily="inherit" textAnchor="middle">
        <text x="13.5" y="18" fontSize="12" fontWeight="700">
          {count}
        </text>
        <path d="M22 9.5 15 27.5" strokeWidth="1.5" strokeLinecap="round" className="stroke-stone-900 dark:stroke-stone-100" />
        <text x="23" y="28" fontSize="10">
          7
        </text>
      </g>
    </svg>
  );
}
