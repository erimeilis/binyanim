import { Fragment, type CSSProperties } from 'react';
import { binyanById } from '@/content/binyanim';
import { rootRoute } from '@/src/shared/route';
import type { Binyan, RootView, VerbView } from '@/src/shared/types';
import { slotPattern } from '@/src/client/patternSlots';
import { RADICAL_TEXT } from '@/src/client/radicalColors';
import VerbMeaning from '@/src/client/components/verb/VerbMeaning';
import { useText } from '@/src/client/lang';
import Flame from './Flame';
import Link from '@/src/client/components/common/Link';
import { menorahLayout, type ArmLayout, type Zone } from './menorahLayout';

/*
 * The menorah lies on its side: a base at the left, Hitpa'el as the straight middle arm, three nested pairs of arms
 * bending up and down from it, and a flame at the right end of each. The three rows above Hitpa'el are the passive
 * zone, the three below the active one, and its own row is neither. The seven text rows are equal in height, so arm i
 * always sits at (i + 0.5) / 7 of the height and the drawing needs no measuring; its shapes are in styles.css.
 */
const ARMS = menorahLayout(100);
/** How far along the stem an arm leaves it, in quarters of its length. */
const LEVEL: Record<ArmLayout['arc'], number> = { outer: 1, middle: 2, inner: 3, stem: 0 };

/** An arm bends from the edge its zone is at; the stem does not bend. */
const EDGE: Record<Zone, (y: number) => CSSProperties> = {
  passive: (y) => ({ top: `${y}%` }),
  middle: () => ({}),
  active: (y) => ({ bottom: `${100 - y}%` }),
};
const armStyle = ({ arc, zone, y }: ArmLayout) => ({ '--level': LEVEL[arc], ...EDGE[zone](y) }) as CSSProperties;

function Drawing({ empty, lit }: { empty: (b: Binyan) => boolean; lit: Binyan | null }) {
  return (
    <div aria-hidden="true" className="arms">
      <span className="menorah-base" />
      {ARMS.map((arm) => (
        <span
          key={arm.binyan}
          data-arm={arm.binyan}
          data-empty={empty(arm.binyan)}
          data-zone={arm.zone}
          data-lit={arm.binyan === lit}
          className="arm"
          style={armStyle(arm)}
        >
          <Flame className="flame" />
        </span>
      ))}
    </div>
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
    <span dir={hebrew ? 'rtl' : 'ltr'} style={hebrew ? { unicodeBidi: 'bidi-override' } : undefined} className="whitespace-nowrap">
      {alts.map((alt, i) => (
        <Fragment key={i}>
          {i > 0 && ' / '}
          {alt.map((p, j) =>
            p.radical ? (
              <span key={j} lang="he" data-radical={p.radical} className={RADICAL_TEXT[p.radical]} title={letter(p.radical)}>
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

/** The row of a binyan beside its arm. An unused one (with a root, no verb) is grey, with the bare pattern. */
function BinyanRow({ binyan, root, verbs, selected, onSelect }: {
  binyan: Binyan;
  root: RootView | null;
  verbs: VerbView[];
  selected: SelectedVerb | null;
  onSelect?: (v: SelectedVerb) => void;
}) {
  const text = useText();
  const { hebrew, display } = binyanById(binyan);
  const { name, sense } = text.binyan[binyan];
  const used = verbs.length > 0;
  return (
    <li data-row={binyan} className="menorah-row">
      <div className={`binyan-name ${root && !used ? 'text-muted' : ''}`}>
        <strong className="font-medium">{name}</strong>
        <span className="text-xl" dir="rtl" lang="he">
          {hebrew}
        </span>
        <Pattern display={display.past ?? ''} radicals={root && used ? root.radicals : []} />
      </div>
      {(!used || binyan === selected?.binyan) && (
        <p className={`leading-tight text-muted ${root ? 'mt-1 text-[0.8125rem]' : ''}`}>{sense}</p>
      )}
      {root && used && (
        <ul>
          {verbs.map((v) => (
            <li key={v.id}>
              <Link
                to={{ ...rootRoute(root.key), binyan, slug: v.slug }}
                navigate={onSelect && (() => onSelect({ binyan, slug: v.slug }))}
                current={selected?.binyan === binyan && selected.slug === v.slug}
                className="verb"
              >
                <span className="shrink-0 text-2xl" dir="rtl" lang="he">
                  {v.lemma}
                </span>
                <VerbMeaning verb={v} short className="meaning line-clamp-2" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * The seven-arm binyanim menorah. `root === null` is the home version: every arm shows its pattern with C's and its
 * sense. With a root, each arm shows the pattern with the root slotted in and the root's verbs in that binyan (links),
 * and the chosen verb's arm the binyan's sense as well;
 * an arm with no verb is grey, with the bare pattern, the binyan's sense in small type (so it cannot be taken for a
 * translation) and an unlit (outlined) flame.
 */
export default function Menorah({ root, selected, onSelect }: {
  root: RootView | null;
  selected: SelectedVerb | null;
  onSelect?: (v: SelectedVerb) => void;
}) {
  const text = useText();
  const verbsOf = Map.groupBy(root?.verbs ?? [], (v) => v.binyan);
  return (
    <figure className="menorah">
      <div className="zone top-4 text-(--arm-passive)">{text.menorah.passive}</div>
      <Drawing empty={(b) => root !== null && !verbsOf.has(b)} lit={selected?.binyan ?? null} />
      <ol aria-label={text.home.binyanim} className="menorah-rows">
        {ARMS.map(({ binyan }) => (
          <BinyanRow key={binyan} binyan={binyan} root={root} verbs={verbsOf.get(binyan) ?? []} selected={selected} onSelect={onSelect} />
        ))}
      </ol>
      <div className="zone bottom-4 text-active">{text.menorah.active}</div>
    </figure>
  );
}
