import { useEffect, useState } from 'react';
import { ACTION_NOUN_PATTERN } from '../../../content/mishkalim';
import { FAMILIES, SHAPES, type Family, type Shape } from '../../../content/shapes';
import { fetchShapeCounts } from '../api';
import HebrewInText from '../components/HebrewInText';
import Link from '../components/Link';
import Wheel from '../components/Wheel';
import { useText } from '../lang';
import type { Navigate } from '../router';
import type { ShapeCounts } from '../../shared/types';
import { useMedia } from '../useMedia';

/** Below this width the wheel draws its inner ring alone and the other patterns follow as lists. */
const NARROW = '(max-width: 64rem)';

/** The outer patterns by sector, for a narrow screen: the families in wheel order, then the patterns without one. */
const OUTER: readonly { family: Family | null; shapes: Shape[] }[] = [...FAMILIES.map((f) => f.id), null]
  .map((family) => ({ family, shapes: SHAPES.filter((s) => s.ring === 'outer' && s.family === family) }))
  .filter((g) => g.shapes.length > 0);

function OuterLists({ counts, navigate }: { counts?: ShapeCounts; navigate?: Navigate }) {
  const text = useText();
  const t = text.mishkalim;
  return (
    <div className="space-y-8">
      {OUTER.map(({ family, shapes }) => (
        <section key={family ?? 'other'} className="space-y-3">
          <h3 className="text-muted">
            {family ? t.family[family] : t.other}
            {family && (
              <>
                {' · '}
                <bdi dir="rtl" lang="he" className="text-[1.15em] leading-none">
                  {FAMILIES.find((f) => f.id === family)!.hebrew}
                </bdi>
              </>
            )}
          </h3>
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {shapes.map((s) => {
              const binyan = s.nouns.map((key) => ACTION_NOUN_PATTERN[key]).find((b) => b !== undefined);
              const words = counts?.[s.id]?.words;
              return (
                <li key={s.id}>
                  <Link to={{ name: 'mishkal', id: s.id }} navigate={navigate} className="control gap-2">
                    <bdi dir="rtl" lang="he" className="text-[1.45rem] leading-tight text-ink">
                      {s.template}
                    </bdi>
                    {binyan && <span className="text-sm">{text.words.actionNouns(text.binyan[binyan].name)}</span>}
                    {words !== undefined && <span className="text-sm tabular-nums">{t.words(words)}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** The Mishkalim page for the counts at hand: without them the wheel still shows every pattern, at one size. */
export function MishkalimContent({ counts, failed = false, narrow = false, navigate }: {
  counts?: ShapeCounts;
  failed?: boolean;
  narrow?: boolean;
  navigate?: Navigate;
}) {
  const t = useText().mishkalim;
  return (
    <div className="space-y-5">
      <h1 className="page-title">{t.heading}</h1>
      <p className="max-w-[68ch]">
        <HebrewInText text={t.intro} />
      </p>
      {failed && <p role="alert" className="text-danger">{t.failed}</p>}
      <Wheel counts={counts} rings={narrow ? 'inner' : 'both'} navigate={navigate} />
      <ul className="max-w-[68ch] space-y-1 text-muted">
        <li>{t.tendency}</li>
        {counts && <li>{t.size}</li>}
        {!narrow && <li>{t.outer}</li>}
      </ul>
      {narrow && <OuterLists counts={counts} navigate={navigate} />}
      <section aria-labelledby="plurals-title" className="max-w-[68ch] space-y-3 pt-8">
        <h2 id="plurals-title" className="section-title">
          <HebrewInText text={t.pluralsHeading} />
        </h2>
        <p>
          <HebrewInText text={t.plurals} />
        </p>
        <p className="text-[0.9375rem] text-muted">
          <a href="https://books.openedition.org/obp/20165" target="_blank" rel="noopener" className="text-link" lang="en">
            {t.pluralsSource}
          </a>
        </p>
      </section>
    </div>
  );
}

/** The wheel of noun patterns: every pattern of the site, by meaning family, each a link to its words. */
export default function MishkalimPage({ navigate }: { navigate?: Navigate }) {
  const text = useText();
  const narrow = useMedia(NARROW);
  const [counts, setCounts] = useState<ShapeCounts>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    document.title = text.title.mishkalim;
  }, [text]);

  // The counts are the same in every language: one request for the life of the page.
  useEffect(() => {
    let live = true;
    fetchShapeCounts().then(
      (c) => live && setCounts(c),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, []);

  return <MishkalimContent counts={counts} failed={failed} narrow={narrow} navigate={navigate} />;
}
