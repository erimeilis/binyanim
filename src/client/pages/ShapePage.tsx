import { useEffect, useState, type CSSProperties } from 'react';
import { ACTION_NOUN_PATTERN } from '../../../content/mishkalim';
import { FAMILIES, shapeById } from '../../../content/shapes';
import { fetchShape } from '../api';
import Link from '../components/Link';
import NotFound from '../components/NotFound';
import { groupWords, toneOf } from '../components/RootWords';
import WordCard from '../components/WordCard';
import { zoneOf } from '../components/menorahLayout';
import { DataLangProvider, useLang, useText } from '../lang';
import type { Navigate } from '../router';
import type { Lang } from '../../shared/lang';
import { pluralEnding } from '../../shared/plural';
import type { ShapeView, ShapeWord } from '../../shared/types';

/** A zone's colour for text: the active arm's own orange is too light for small letters. */
const ZONE_TEXT = { passive: 'var(--arm-passive)', middle: 'var(--arm-middle)', active: 'var(--active-text)' } as const;

/** Of a pattern's masculine nouns with a plural, how many take ־וֹת. */
function masculinePlurals(words: readonly ShapeWord[]): { ot: number; all: number } {
  const endings = words.filter((w) => w.pos === 'noun' && w.gender === 'masculine').map((w) => pluralEnding(w.plural)).filter((e) => e !== null);
  return { ot: endings.filter((e) => e === 'ot').length, all: endings.length };
}

/**
 * A pattern's page for the data at hand: `undefined` while it loads, `null` when the site knows no such pattern.
 * The heading comes from the content, so it shows before the words arrive.
 */
export function ShapeContent({ id, data, error = false, navigate }: {
  id: string;
  data: ShapeView | null | undefined;
  error?: boolean;
  navigate?: Navigate;
}) {
  const text = useText();
  const page = useLang();
  const shape = shapeById(id);
  if (!shape || data === null) return <NotFound navigate={navigate} />;
  const t = text.mishkalim;
  const words = data?.words ?? [];
  // Pealim's own names for the pattern, as its words carry them; the id until they are here.
  const names = [...new Set(words.map((w) => w.pattern).filter((p): p is string => !!p))];
  const family = FAMILIES.find((f) => f.id === shape.family);
  const meaning = t.meaning[shape.id];
  const binyan = shape.nouns.map((key) => ACTION_NOUN_PATTERN[key]).find((b) => b !== undefined);
  const masculine = masculinePlurals(words);
  return (
    <div className="space-y-5">
      <p>
        <Link to={{ name: 'mishkalim' }} navigate={navigate} className="text-link">
          {`← ${t.back}`}
        </Link>
      </p>
      {/* The pattern on the right, what is said about it on the left; under the pattern when both do not fit. */}
      <div className="flex flex-row-reverse flex-wrap items-center gap-x-8 gap-y-3">
        <h1 className="page-title flex max-w-full flex-col items-end text-right">
          <span dir="rtl" lang="he" className="text-[3.25rem] leading-tight">
            {shape.template}
          </span>
          <span className="text-xl text-muted">{(names.length > 0 ? names : [shape.id]).map(text.words.pattern).join(' · ')}</span>
        </h1>
        <div className="min-w-0 grow basis-56 space-y-1">
          {family && (
            <p>
              <span className="text-muted">{`${t.familyLabel}: `}</span>
              {`${t.family[family.id]} · `}
              <bdi dir="rtl" lang="he" className="text-[1.15em] leading-none">
                {family.hebrew}
              </bdi>
            </p>
          )}
          {/* The meaning of an action-noun pattern names its binyan, so it takes the colour of that binyan's zone. */}
          {meaning && (
            <p className="first-letter:uppercase" data-binyan={binyan} style={binyan && { color: ZONE_TEXT[zoneOf(binyan)] }}>
              {meaning}
            </p>
          )}
          {!family && !meaning && <p className="text-muted">{t.noFamily}</p>}
          {words.length > 0 && (
            <p className="text-muted">
              {t.words(words.length)}
              {masculine.all > 0 && ` · ${t.masculineOt(masculine.ot, masculine.all)}`}
            </p>
          )}
        </div>
      </div>
      {data === undefined && !error && <p role="status">{text.loading}</p>}
      {data === undefined && error && <p role="alert" className="text-danger">{t.shapeFailed}</p>}
      {data && words.length === 0 && <p>{t.empty}</p>}
      {data && words.length > 0 && (
        <DataLangProvider lang={data.lang ?? 'en'}>
          {groupWords(words, text.words).map((g) => (
            <section key={g.title} data-pos={g.pos} className="tone space-y-5" style={{ '--tone': `var(${toneOf(g.pos)})` } as CSSProperties}>
              <h2 className="text-[1.0625rem] font-normal" style={{ color: 'var(--tone)' }}>
                {g.title} <span className="text-base">({g.words.length})</span>
              </h2>
              <ul className="entries">
                {g.words.map((w) => (
                  <WordCard key={w.slug} word={w} navigate={navigate} root={{ key: w.rootKey, root: w.root }} />
                ))}
              </ul>
            </section>
          ))}
        </DataLangProvider>
      )}
      {/* An error after a language switch: the old language's words stay, with the reason they did not change. */}
      {data && error && data.lang !== (page === 'en' ? undefined : page) && <p role="alert" className="text-danger">{t.shapeFailed}</p>}
    </div>
  );
}

/** One pattern of the wheel: what it is, and every word of the site built in it, with the word's root. */
export default function ShapePage({ id, initial, navigate }: {
  id: string;
  /** The pattern's words when they are already at hand; otherwise they are fetched. */
  initial?: ShapeView | null;
  navigate?: Navigate;
}) {
  const lang = useLang();
  const text = useText();
  const [loaded, setLoaded] = useState<{ id: string; lang: Lang; data: ShapeView | null | undefined }>(() => ({ id, lang, data: initial }));
  const [failed, setFailed] = useState<{ id: string; lang: Lang } | null>(null);
  // After a language switch the page keeps the old language's words until the new ones land, or if that fails.
  const data = loaded.id === id && (loaded.data !== null || loaded.lang === lang) ? loaded.data : undefined;

  useEffect(() => {
    if (loaded.id === id && loaded.lang === lang && loaded.data !== undefined) return;
    let live = true;
    setFailed(null);
    if (loaded.id !== id) setLoaded({ id, lang, data: undefined });
    fetchShape(id, lang).then(
      (s) => live && setLoaded({ id, lang, data: s }),
      () => live && setFailed({ id, lang }),
    );
    return () => {
      live = false;
    };
    // Only a new pattern or language needs data; `loaded` is read to skip the fetch when the data is already here.
  }, [id, lang]);

  const template = shapeById(id)?.template;
  const title = data === null || !template ? text.title.notFound : text.title.mishkal(template);
  useEffect(() => {
    document.title = title;
  }, [title]);

  return <ShapeContent id={id} data={data} error={failed?.id === id && failed.lang === lang} navigate={navigate} />;
}
