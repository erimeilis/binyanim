import type { CSSProperties, JSX } from 'react';
import { ACTION_NOUN_PATTERN } from '../../../content/mishkalim';
import { FAMILIES, shapeById } from '../../../content/shapes';
import type { ShapeCounts } from '../../shared/types';
import { useLang, useText } from '../lang';
import { hrefFor, type Navigate, type Route } from '../router';
import { zoneOf } from './menorahLayout';
import { labelWidth, wheelLayout, wheelPoint, type SectorId } from './wheelLayout';

export const WHEEL_SIDE = { both: 900, inner: 360 };

const TONES: Record<SectorId, string> = {
  people: '--noun',
  instruments: '--adverb',
  places: '--preposition',
  actions: '--conjunction',
  qualities: '--adjective',
  conditions: '--pronoun',
  other: '--other',
};

export default function Wheel({ counts, rings, navigate }: {
  counts?: ShapeCounts;
  rings: 'both' | 'inner';
  navigate?: Navigate;
}): JSX.Element {
  const lang = useLang();
  const text = useText();
  const side = WHEEL_SIDE[rings];
  const radius = side / 2;
  const compact = rings === 'inner';
  const nameSize = compact ? 12 : 14;
  const { sectors, labels, names, ringRadius } = wheelLayout(side, counts, rings);

  return (
    <svg className="wheel" viewBox={`0 0 ${side} ${side}`} style={{ maxWidth: side }} role="group" aria-label={text.mishkalim.wheel}>
      <g aria-hidden="true">
        {sectors.map(({ id, from, to }) => {
          const start = wheelPoint(side, radius, from);
          const end = wheelPoint(side, radius, to);
          return (
            <path
              key={id}
              className="wheel-sector"
              style={{ '--tone': `var(${TONES[id]})` } as CSSProperties}
              d={`M ${radius} ${radius} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${end.x} ${end.y} Z`}
            />
          );
        })}
        {sectors.map(({ id, from }) => {
          const end = wheelPoint(side, radius, from);
          return <line key={id} className="wheel-rule" x1={radius} y1={radius} x2={end.x} y2={end.y} />;
        })}
        <circle className="wheel-rule" cx={radius} cy={radius} r={radius - 0.5} />
        {!compact && (() => {
          // The line between the rings runs through the families only: the other patterns have one band.
          const families = sectors.filter(({ id }) => id !== 'other');
          const start = wheelPoint(side, ringRadius, families[0].from);
          const end = wheelPoint(side, ringRadius, families.at(-1)!.to);
          const sweep = families.at(-1)!.to - families[0].from;
          return <path className="wheel-rule" d={`M ${start.x} ${start.y} A ${ringRadius} ${ringRadius} 0 ${sweep > 180 ? 1 : 0} 1 ${end.x} ${end.y}`} />;
        })()}
      </g>

      {names.map(({ id, x, y }) => {
        const hebrew = FAMILIES.find((family) => family.id === id)?.hebrew;
        const name = id === 'other' ? text.mishkalim.other : text.mishkalim.family[id];
        return (
          <g key={id} className="wheel-name" fontSize={nameSize} textAnchor="middle" dominantBaseline="central">
            {hebrew && <text x={x} y={y - nameSize * 0.6} lang="he" direction="rtl">{hebrew}</text>}
            <text x={x} y={y + (hebrew ? nameSize * 0.6 : 0)} lang={lang}>{name}</text>
          </g>
        );
      })}

      <text className="wheel-root" x={radius} y={radius} textAnchor="middle" dominantBaseline="central" fontSize={compact ? 20 : 32} lang="he" direction="rtl">ק־ט־ל</text>

      {labels.map(({ id, x, y, size }) => {
        const shape = shapeById(id)!;
        const binyan = shape.nouns.map((key) => ACTION_NOUN_PATTERN[key]).find(Boolean);
        const description = [shape.template];
        if (binyan) description.push(text.words.actionNouns(text.binyan[binyan].name));
        if (counts?.[id]) description.push(text.mishkalim.words(counts[id].words));
        const to: Route = { name: 'mishkal', id };
        const halfWidth = labelWidth(shape.template, size) / 2 + 3;
        const halfHeight = size * 0.7 + 5;
        return (
          <a
            key={id}
            href={hrefFor(to, lang)}
            aria-label={description.join(', ')}
            onClick={(e) => {
              if (!navigate || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              navigate(to);
            }}
          >
            <rect className="wheel-hit" x={x - halfWidth} y={y - halfHeight} width={halfWidth * 2} height={halfHeight * 2} />
            <text x={x} y={y} lang="he" direction="rtl" textAnchor="middle" dominantBaseline="central" fontSize={size}>{shape.template}</text>
            {binyan && <circle aria-hidden="true" cx={x} cy={y + size * 0.7 + 2} r={2} fill={`var(--arm-${zoneOf(binyan)})`} />}
          </a>
        );
      })}
    </svg>
  );
}
