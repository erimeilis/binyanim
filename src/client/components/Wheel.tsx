import type { CSSProperties, JSX } from 'react';
import { ACTION_NOUN_PATTERN } from '../../../content/mishkalim';
import { FAMILIES, shapeById, type Family } from '../../../content/shapes';
import type { ShapeCounts } from '../../shared/types';
import { useLang, useText } from '../lang';
import { hrefFor, type Navigate, type Route } from '../router';
import { zoneOf } from './menorahLayout';
import { ringPath, wheelLayout } from './wheelLayout';

export const WHEEL_SIDE = { both: 900, inner: 360 };

/** Each family's colour, a token of styles.css. */
export const FAMILY_TONE: Record<Family, string> = {
  people: '--noun',
  instruments: '--adverb',
  places: '--preposition',
  actions: '--conjunction',
  qualities: '--adjective',
  conditions: '--pronoun',
};

const tone = (family: Family) => ({ '--tone': `var(${FAMILY_TONE[family]})` }) as CSSProperties;

/**
 * The wheel of noun patterns as a ring table: the root in the hub, a coloured band that names each family, then one
 * cell per pattern, the typical ones in the inner ring. Each cell is a link to its pattern's page.
 */
export default function Wheel({ counts, rings, navigate }: {
  counts?: ShapeCounts;
  rings: 'both' | 'inner';
  navigate?: Navigate;
}): JSX.Element {
  const lang = useLang();
  const text = useText();
  const side = WHEEL_SIDE[rings];
  const compact = rings === 'inner';
  const { sectors, labels, names, hub, band, outer } = wheelLayout(side, counts, rings);

  return (
    <svg className="wheel" viewBox={`0 0 ${side} ${side}`} style={{ maxWidth: side }} role="group" aria-label={text.mishkalim.wheel}>
      <g aria-hidden="true">
        {sectors.map(({ id, from, to }) => (
          <g key={id} style={tone(id)}>
            {/* A family with fewer patterns in the outer ring still has its place there: the wheel stays round. */}
            {!compact && <path className="wheel-room" d={ringPath(side, outer, from, to)} />}
            <path className="wheel-band" d={ringPath(side, band, from, to)} />
          </g>
        ))}
      </g>

      {names.map(({ id, x, y }) => (
        // The compact wheel has room for the Hebrew name alone; the page lists the names beside it.
        <g key={id} className="wheel-name" textAnchor="middle" dominantBaseline="central">
          <text x={x} y={compact ? y : y - 8} fontSize={compact ? 13 : 17} fontWeight={700} lang="he" direction="rtl">
            {FAMILIES.find((family) => family.id === id)!.hebrew}
          </text>
          {!compact && <text x={x} y={y + 11} fontSize={11.5} lang={lang}>{text.mishkalim.family[id]}</text>}
        </g>
      ))}

      <circle className="wheel-hub" cx={side / 2} cy={side / 2} r={hub} />
      <text className="wheel-root" x={side / 2} y={side / 2} textAnchor="middle" dominantBaseline="central" fontSize={compact ? 19 : 30} lang="he" direction="rtl">ק־ט־ל</text>

      {labels.map(({ id, sector, ring, from, to, r0, r1, x, y, size }) => {
        const shape = shapeById(id)!;
        const binyan = shape.nouns.map((key) => ACTION_NOUN_PATTERN[key]).find(Boolean);
        const words = counts?.[id]?.words;
        const description = [shape.template];
        if (binyan) description.push(text.words.actionNouns(text.binyan[binyan].name));
        if (words !== undefined) description.push(text.mishkalim.words(words));
        const route: Route = { name: 'mishkal', id };
        // The number of words stands under the pattern; the pattern moves up to keep the pair in the middle.
        const numbered = words !== undefined && !compact;
        const top = numbered ? y - 7 : y;
        return (
          <a
            key={id}
            href={hrefFor(route, lang)}
            aria-label={description.join(', ')}
            style={tone(sector)}
            onClick={(e) => {
              if (!navigate || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              navigate(route);
            }}
          >
            <path className={`wheel-cell wheel-cell-${ring}`} d={ringPath(side, [r0, r1], from, to)} />
            <text x={x} y={top} lang="he" direction="rtl" textAnchor="middle" dominantBaseline="central" fontSize={size}>{shape.template}</text>
            {numbered && <text className="wheel-count" x={x} y={top + size * 0.7 + 11} textAnchor="middle" dominantBaseline="central" fontSize={11}>{words}</text>}
            {binyan && <circle className="wheel-mark" aria-hidden="true" cx={x + (numbered ? 16 : 0)} cy={top + size * 0.7 + (numbered ? 11 : 4)} r={2.5} fill={`var(--arm-${zoneOf(binyan)})`} />}
          </a>
        );
      })}
    </svg>
  );
}
