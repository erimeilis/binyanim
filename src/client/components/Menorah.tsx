import { Fragment } from 'react';
import { BINYANIM } from '../../../content/binyanim';
import type { Binyan, RootView, VerbView } from '../../shared/types';
import { slotPattern } from '../patternSlots';
import { RADICAL_TEXT } from '../radicalColors';
import VerbMeaning from './VerbMeaning';
import { useText } from '../lang';
import Link from './Link';
import { menorahLayout, type ArmLayout } from './menorahLayout';

/*
 * The menorah lies on its side: a base bar at the left, Hitpa'el as the straight middle bar,
 * three nested half-arcs opening to the right, and a cone at the right end of every arm; the
 * top half is the passive zone, the bottom half the active zone. The drawing is one SVG in a
 * narrow left column; each arm's text is an HTML row right of its cone. The seven rows are
 * equal-height grid rows, and the SVG stretches over them (preserveAspectRatio="none", strokes
 * that do not scale), so each arm's end lands on the middle of its row: arm i sits at
 * y = (i + 0.5) / 7 of the height.
 */
const H = 700;
const W = 100;
const ARMS = menorahLayout(H);
const STEM_Y = H / 2;
const BASE_W = 7;
const CX = 64; // centre of the arcs
const RX = 16; // horizontal radius per arc level (inner 1, middle 2, outer 3)
const ARC_LEVEL: Record<Exclude<ArmLayout['arc'], 'stem'>, number> = { inner: 1, middle: 2, outer: 3 };
const CONE_X = 84;

function armPath(arm: ArmLayout): string {
  if (arm.arc === 'stem') return `M ${BASE_W} ${STEM_Y} H ${CONE_X}`;
  const ry = Math.abs(STEM_Y - arm.y);
  const rx = ARC_LEVEL[arm.arc] * RX;
  const sweep = arm.y < STEM_Y ? 0 : 1;
  return `M ${CONE_X} ${arm.y} H ${CX} A ${rx} ${ry} 0 0 ${sweep} ${CX - rx} ${STEM_Y}`;
}

const cone = (y: number) => `${CONE_X},${y - 6} ${W},${y - 22} ${W},${y + 22} ${CONE_X},${y + 6}`;

function Drawing({ empty }: { empty: (b: Binyan) => boolean }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      className="absolute inset-0 h-full w-full text-stone-800 dark:text-stone-300"
    >
      <rect x={0} y={STEM_Y - 160} width={BASE_W} height={320} fill="currentColor" />
      {ARMS.map((arm) => (
        <g key={arm.binyan} data-arm={arm.binyan} data-empty={empty(arm.binyan) ? 'true' : 'false'} className={`${arm.zone === 'passive' ? 'dark:text-sky-300' : 'dark:text-amber-300'} ${empty(arm.binyan) ? 'opacity-40 dark:opacity-60' : ''}`}>
          <path d={armPath(arm)} fill="none" stroke="currentColor" strokeWidth={6} vectorEffect="non-scaling-stroke" />
          <polygon points={cone(arm.y)} fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

/**
 * The binyan's past pattern; with a root, its radicals slotted in for the C's, each in its colour. Hebrew always reads
 * right to left: once a root letter is in, every character of the pattern (Latin vowels too) is laid out right to left,
 * so `niשׁlaט` reads נ-i-שׁ-l-a-ט from the right. A bare `niCCaC` has no Hebrew and stays left to right.
 */
export function Pattern({ display, radicals }: { display: string; radicals: readonly string[] }) {
  const letter = useText().breakdown.part.root;
  const alts = slotPattern(display, radicals);
  const hebrew = alts.some((alt) => alt.some((p) => p.radical));
  return (
    <span dir={hebrew ? 'rtl' : 'ltr'} style={hebrew ? { unicodeBidi: 'bidi-override' } : undefined} className="font-mono text-sm">
      {alts.map((alt, i) => (
        <Fragment key={i}>
          {i > 0 && ' / '}
          {alt.map((p, j) =>
            p.radical ? (
              <span key={j} lang="he" data-radical={p.radical} className={`font-sans text-base font-semibold ${RADICAL_TEXT[p.radical]}`} title={letter(p.radical)}>
                {p.text}
              </span>
            ) : (
              <Fragment key={j}>{p.text}</Fragment>
            ),
          )}
        </Fragment>
      ))}
    </span>
  );
}

export interface SelectedVerb {
  binyan: Binyan;
  slug: string;
}

/**
 * The seven-arm binyanim menorah. `root === null` is the home version: every arm shows its
 * pattern with C's and its sense. With a root, each arm shows the pattern with the root slotted
 * in, its sense and the root's verbs in that binyan (links); an arm with no verb is dimmed.
 */
export default function Menorah({ root, selected, onSelect }: {
  root: RootView | null;
  selected: SelectedVerb | null;
  onSelect?: (v: SelectedVerb) => void;
}) {
  const text = useText();
  const verbsOf = (b: Binyan): VerbView[] => root?.verbs.filter((v) => v.binyan === b) ?? [];
  const empty = (b: Binyan) => root !== null && verbsOf(b).length === 0;
  const zoneLabel = 'pointer-events-none absolute left-1.5 text-[0.625rem] font-semibold uppercase tracking-wide';
  return (
    <figure
      className="relative overflow-hidden rounded-lg border border-stone-200 dark:border-stone-700 [--passive:#e0f2fe] [--active:#fef3c7] dark:[--passive:#172c3b] dark:[--active:#362714]"
      style={{ backgroundImage: 'linear-gradient(to bottom, var(--passive) 50%, var(--active) 50%)' }}
    >
      <div className={`${zoneLabel} top-0.5 text-sky-900 dark:text-sky-200`}>{text.menorah.passive}</div>
      <div className="grid grid-cols-[4rem_minmax(0,1fr)] sm:grid-cols-[6rem_minmax(0,1fr)]">
        <div className="relative">
          <Drawing empty={empty} />
        </div>
        <ol aria-label={text.home.binyanim} className="grid" style={{ gridTemplateRows: 'repeat(7, 1fr)' }}>
          {ARMS.map((arm) => {
            const info = BINYANIM.find((b) => b.id === arm.binyan)!;
            const verbs = verbsOf(arm.binyan);
            const isEmpty = empty(arm.binyan);
            const open = selected?.binyan === arm.binyan && verbs.some((v) => v.slug === selected.slug);
            return (
              <li
                key={arm.binyan}
                data-row={arm.binyan}
                className={`flex min-h-16 flex-col justify-center py-1 pr-2 pl-1.5 ${isEmpty ? 'opacity-40 dark:opacity-100 dark:text-stone-400' : ''} ${open ? 'bg-white/60 dark:bg-stone-700' : ''}`}
              >
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold">{text.binyan[arm.binyan].name}</span>
                  <span className="text-xl" dir="rtl" lang="he">
                    {info.hebrew}
                  </span>
                  <Pattern display={info.display.past ?? ''} radicals={root?.radicals ?? []} />
                </div>
                <p className="text-xs leading-snug text-stone-700 dark:text-inherit">{text.binyan[arm.binyan].sense}</p>
                {verbs.length > 0 && (
                  <ul className="mt-1 space-y-0.5">
                    {verbs.map((v) => {
                      const current = selected?.binyan === v.binyan && selected.slug === v.slug;
                      return (
                        <li key={v.id}>
                          <Link
                            to={{ name: 'root', key: root!.key, binyan: v.binyan, slug: v.slug, form: null }}
                            navigate={onSelect ? () => onSelect({ binyan: v.binyan, slug: v.slug }) : undefined}
                            current={current}
                            className={`-mx-1 inline-flex min-h-11 flex-wrap items-baseline gap-x-2 cursor-pointer rounded px-1 py-0.5 hover:bg-white/80 dark:hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-600 dark:focus-visible:ring-stone-300 ${current ? 'bg-white ring-1 ring-stone-400 dark:bg-stone-800 dark:ring-stone-400' : ''}`}
                          >
                            <span className="text-xl" dir="rtl" lang="he">
                              {v.lemma}
                            </span>
                            <VerbMeaning verb={v} short className="line-clamp-1 text-sm" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <div className={`${zoneLabel} bottom-0.5 text-amber-900 dark:text-amber-200`}>{text.menorah.active}</div>
    </figure>
  );
}
