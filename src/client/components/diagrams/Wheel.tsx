import { found } from '@/src/shared/found';
import type { CSSProperties } from 'react';
import { actionNounBinyan } from '@/content/mishkalim';
import { familyById, shapeById, type Family } from '@/content/shapes';
import type { ShapeCounts } from '@/src/shared/types';
import { followLink } from '@/src/client/components/common/Link';
import { useLang, useText } from '@/src/client/lang';
import { hrefFor, type Navigate, type Route } from '@/src/client/router';
import { zoneOf } from './menorahLayout';
import { ringPath, wheelLayout, type Rings, type WheelLabel } from './wheelLayout';

const WHEEL_SIDE = { both: 900, inner: 360 };

/** Each family's colour, a token of styles.css. */
const FAMILY_TONE: Record<Family, string> = {
  people: '--noun',
  instruments: '--adverb',
  places: '--preposition',
  actions: '--conjunction',
  qualities: '--adjective',
  conditions: '--pronoun',
};

/** Gives what it is on, and everything in it, the family's colour. */
export const familyTone = (family: Family) => ({ '--tone': `var(${FAMILY_TONE[family]})` }) as CSSProperties;

/** How a text of the wheel stands on its point, and one in Hebrew. */
const CENTRED = { textAnchor: 'middle', dominantBaseline: 'central' } as const;
const HEBREW = { ...CENTRED, lang: 'he', direction: 'rtl' } as const;

/** A family's name on its band. The compact wheel has room for the Hebrew name alone; the page lists the names beside it. */
function FamilyName({ id, x, y, compact }: { id: Family; x: number; y: number; compact: boolean }) {
  const lang = useLang();
  const text = useText();
  const hebrew = familyById(id).hebrew;
  return (
    <g className="wheel-name" {...CENTRED}>
      {compact ? (
        <text x={x} y={y} fontSize={13} fontWeight={700} lang="he" direction="rtl">{hebrew}</text>
      ) : (
        <>
          <text x={x} y={y - 8} fontSize={17} fontWeight={700} lang="he" direction="rtl">{hebrew}</text>
          <text x={x} y={y + 11} fontSize={11.5} lang={lang}>{text.mishkalim.family[id]}</text>
        </>
      )}
    </g>
  );
}

/** One pattern: its template, how many words it has (`numbered`), and a dot in the colour of the binyan it is the action noun of. */
function PatternCell({ side, label, words, numbered, navigate }: {
  side: number;
  label: WheelLabel;
  words?: number;
  numbered: boolean;
  navigate?: Navigate;
}) {
  const lang = useLang();
  const text = useText();
  const { id, sector, ring, from, to, r0, r1, x, y, size } = label;
  const shape = found(shapeById(id), id);
  const binyan = actionNounBinyan(shape);
  const description = [
    shape.template,
    binyan && text.words.actionNouns(text.binyan[binyan].name),
    words !== undefined && text.mishkalim.words(words),
  ].filter(Boolean).join(', ');
  const route: Route = { name: 'mishkal', id };
  // The number of words stands under the pattern; the pattern moves up to keep the pair in the middle.
  const top = numbered ? y - 7 : y;
  const under = top + size * 0.7;
  return (
    <a href={hrefFor(route, lang)} aria-label={description} style={familyTone(sector)} onClick={(e) => followLink(e, route, navigate)}>
      <path className={`wheel-cell wheel-cell-${ring}`} d={ringPath(side, [r0, r1], from, to)} />
      <text x={x} y={top} {...HEBREW} fontSize={size}>{shape.template}</text>
      {numbered && <text className="wheel-count" x={x} y={under + 11} {...CENTRED} fontSize={11}>{words}</text>}
      {binyan && (
        <circle className="wheel-mark" aria-hidden="true" cx={numbered ? x + 16 : x} cy={under + (numbered ? 11 : 4)} r={2.5} fill={`var(--arm-${zoneOf(binyan)})`} />
      )}
    </a>
  );
}

/**
 * The wheel of noun patterns as a ring table: the root in the hub, a coloured band that names each family, then one
 * cell per pattern, the typical ones in the inner ring. Each cell is a link to its pattern's page.
 */
export default function Wheel({ counts, rings, navigate }: {
  counts?: ShapeCounts;
  rings: Rings;
  navigate?: Navigate;
}) {
  const text = useText();
  const side = WHEEL_SIDE[rings];
  const compact = rings === 'inner';
  const { sectors, labels, names, hub, band, outer } = wheelLayout(side, counts, rings);

  return (
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a drawing has no tag for a group of links
    <svg className="wheel" viewBox={`0 0 ${side} ${side}`} style={{ maxWidth: side }} role="group" aria-label={text.mishkalim.wheel}>
      <g aria-hidden="true">
        {sectors.map(({ id, from, to }) => (
          <g key={id} style={familyTone(id)}>
            {/* A family with fewer patterns in the outer ring still has its place there: the wheel stays round. */}
            {!compact && <path className="wheel-room" d={ringPath(side, outer, from, to)} />}
            <path className="wheel-band" d={ringPath(side, band, from, to)} />
          </g>
        ))}
      </g>

      {names.map((name) => <FamilyName key={name.id} {...name} compact={compact} />)}

      <circle className="wheel-hub" cx={side / 2} cy={side / 2} r={hub} />
      <text className="wheel-root" x={side / 2} y={side / 2} {...HEBREW} fontSize={compact ? 19 : 30}>ק־ט־ל</text>

      {labels.map((label) => {
        const words = counts?.[label.id]?.words;
        return <PatternCell key={label.id} side={side} label={label} words={words} numbered={words !== undefined && !compact} navigate={navigate} />;
      })}
    </svg>
  );
}
