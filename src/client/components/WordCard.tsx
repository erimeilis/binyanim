import { ACTION_NOUN_PATTERN } from '../../../content/mishkalim';
import { shapeOfWord } from '../../../content/shapes';
import type { Text } from '../../../content/text';
import { otherGenderEnding } from '../../shared/plural';
import type { WordView } from '../../shared/types';
import { useDataLang, useText } from '../lang';
import type { Navigate } from '../router';
import HebrewInText from './HebrewInText';
import Link from './Link';

/** "kittul pattern · Pi'el action-noun pattern": what a word's pattern says, when it has one. */
function patternNote(w: WordView, text: Text): string | null {
  if (!w.pattern) return null;
  const binyan = w.patternKey ? ACTION_NOUN_PATTERN[w.patternKey] : undefined;
  const pattern = text.words.pattern(w.pattern);
  return binyan ? `${pattern} · ${text.words.actionNouns(text.binyan[binyan].name)}` : pattern;
}

/**
 * One word of a root: the word, a noun's gender and plural, its meaning, its pattern and its Pealim page. A pattern on
 * the wheel links to its page. With `root` (on a pattern's page) the card links to the word's root instead.
 */
export default function WordCard({ word: w, navigate, root }: {
  word: WordView;
  navigate?: Navigate;
  root?: { key: string; root: string };
}) {
  const text = useText();
  const written = useDataLang();
  // On a pattern's page (`root` given) the pattern is the page itself: the cards do not repeat it.
  const note = root ? null : patternNote(w, text);
  const shape = shapeOfWord(w);
  // Only a noun has one gender and one plural; an adjective takes every gender, whatever its page line says.
  const noun = w.pos === 'noun';
  const plural = noun ? w.plural : null;
  const other = noun && w.gender && otherGenderEnding(w.gender, plural) ? text.words.otherEnding[w.gender] : null;
  return (
    <li>
      <span className="text-[1.55rem] leading-snug" dir="rtl" lang="he">
        {w.lemma}
      </span>
      {w.gender && noun && (
        <span className="ml-3 text-sm text-muted" title={text.words.gender[w.gender]}>
          {text.words.genderShort[w.gender]}
        </span>
      )}
      {plural && (
        <span className="ml-3 text-sm text-muted">
          {`${text.words.pluralShort} `}
          <bdi dir="rtl" lang="he" className="text-[1.2rem] leading-none text-ink">
            {plural}
          </bdi>
        </span>
      )}
      {other && (
        <p className="other-ending text-sm">
          <HebrewInText text={other} />
        </p>
      )}
      {w.translation && <p lang={written.attr(w)}>{w.translation}</p>}
      <p className="text-[0.9375rem] text-muted">
        {note && shape && (
          <Link to={{ name: 'mishkal', id: shape.id }} navigate={navigate} className="text-link mr-3">
            <bdi dir="rtl" lang="he" className="text-[1.15em] leading-none text-ink">
              {shape.template}
            </bdi>
            {` ${note}`}
          </Link>
        )}
        {note && !shape && <span className="mr-3">{note}</span>}
        {root && (
          <Link to={{ name: 'root', key: root.key, binyan: null, slug: null, form: null }} navigate={navigate} className="text-link mr-3">
            <bdi dir="rtl" lang="he" className="text-[1.15em] leading-none text-ink">
              {root.root}
            </bdi>
          </Link>
        )}
        {w.sourceUrl && (
          <a href={w.sourceUrl} target="_blank" rel="noopener" className="text-link">
            Pealim
          </a>
        )}
      </p>
    </li>
  );
}
