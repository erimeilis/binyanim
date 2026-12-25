import { actionNounBinyan } from '@/content/mishkalim';
import { familyById, shapeById, type Shape } from '@/content/shapes';
import { fetchShape } from '@/src/client/api';
import Link from '@/src/client/components/common/Link';
import NotFound from '@/src/client/components/common/NotFound';
import { WordGroups } from '@/src/client/components/root/RootWords';
import { zoneOf, type Zone } from '@/src/client/components/diagrams/menorahLayout';
import { DataLangProvider, useLang, useText } from '@/src/client/lang';
import type { Navigate } from '@/src/client/router';
import { masculinePlurals } from '@/src/shared/plural';
import type { ShapeView, ShapeWord } from '@/src/shared/types';
import { useLoaded } from '@/src/client/useLoaded';
import { usePageTitle } from '@/src/client/usePageTitle';

/** A zone's colour for text: the active arm's own orange is too light for small letters. */
const ZONE_TEXT: Record<Zone, string> = { passive: 'var(--arm-passive)', middle: 'var(--arm-middle)', active: 'var(--active-text)' };

/** The pattern on the right, what is said about it on the left; under the pattern when both do not fit. */
function ShapeHeading({ shape, words }: { shape: Shape; words: readonly ShapeWord[] }) {
  const text = useText();
  const t = text.mishkalim;
  // Pealim's own names for the pattern, as its words carry them; the id until they are here.
  const names = [...new Set(words.map((w) => w.pattern).filter((p) => p !== null))];
  const family = shape.family && familyById(shape.family);
  const meaning = t.meaning[shape.id];
  const binyan = actionNounBinyan(shape);
  const masculine = masculinePlurals(words);
  return (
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
  );
}

/** The words built in the pattern, or that there are none. */
function ShapeWords({ data, navigate }: { data: ShapeView; navigate?: Navigate }) {
  const text = useText().mishkalim;
  if (data.words.length === 0) return <p>{text.empty}</p>;
  return (
    <DataLangProvider lang={data.lang ?? 'en'}>
      <WordGroups words={data.words} rootOf={(w) => ({ key: w.rootKey, root: w.root })} navigate={navigate} />
    </DataLangProvider>
  );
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
  // After a failed language switch the old language's words stay, with the reason they did not change.
  const upToDate = data !== undefined && (data.lang ?? 'en') === page;
  return (
    <div className="space-y-5">
      <p>
        <Link to={{ name: 'mishkalim' }} navigate={navigate} className="text-link">
          {`← ${t.back}`}
        </Link>
      </p>
      <ShapeHeading shape={shape} words={data?.words ?? []} />
      {data === undefined && !error && <output className="block">{text.loading}</output>}
      {data && <ShapeWords data={data} navigate={navigate} />}
      {error && !upToDate && <p role="alert" className="text-danger">{t.shapeFailed}</p>}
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
  const { data, failed } = useLoaded({ item: id, lang, load: () => fetchShape(id, lang), known: initial });
  const template = shapeById(id)?.template;
  usePageTitle(data === null || !template ? text.title.notFound : text.title.mishkal(template));

  return <ShapeContent id={id} data={data} error={failed} navigate={navigate} />;
}
