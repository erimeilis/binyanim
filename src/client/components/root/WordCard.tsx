import { ACTION_NOUN_PATTERN } from '@/content/mishkalim';
import { shapeOfWord } from '@/content/shapes';
import type { Text } from '@/content/text';
import { plain, rootRadicals } from '@/src/shared/hebrew';
import { rootRoute } from '@/src/shared/route';
import { otherGenderEnding, usualPlural } from '@/src/shared/plural';
import type { WordView } from '@/src/shared/types';
import { withoutEmoji } from '@/src/shared/withoutEmoji';
import { useDataLang, useText } from '@/src/client/lang';
import type { Navigate } from '@/src/client/router';
import HebrewInText from '@/src/client/components/common/HebrewInText';
import Link from '@/src/client/components/common/Link';
import { PeopleIcon } from '@/src/client/components/common/PersonIcon';
import RootLetters from './RootLetters';
import SourceLink from './SourceLink';

/** "kittul pattern · Pi'el action-noun pattern": what a word's pattern says, when it has one. */
function patternNote(w: WordView, text: Text): string | null {
  if (!w.pattern) return null;
  const binyan = w.patternKey ? ACTION_NOUN_PATTERN[w.patternKey] : undefined;
  const pattern = text.words.pattern(w.pattern);
  return binyan ? `${pattern} · ${text.words.actionNouns(text.binyan[binyan].name)}` : pattern;
}

const FIGURE = { masculine: 'm', feminine: 'f', none: 'none' } as const;
/** The verb forms' icon for a noun's gender and number, named for a screen reader and on hover. */
function NounIcon({ gender, number, label }: { gender: WordView['gender']; number: 'sg' | 'pl'; label: string }) {
  return (
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- <img> cannot hold a drawing that takes the page's colours
    <span role="img" aria-label={label} title={label} className="noun-icon">
      <PeopleIcon person={null} number={number} gender={FIGURE[gender ?? 'none']} size="size-6" />
    </span>
  );
}

/** What a word means and, for a noun, its gender and a plural that does not go without saying. */
function WordAbout({ word: w }: { word: WordView }) {
  const text = useText().words;
  const written = useDataLang();
  // Only a noun has one gender and one plural; an adjective takes every gender, whatever its page line says.
  const noun = w.pos === 'noun';
  const gender = noun ? w.gender : null;
  // The usual plural (־ִים for a masculine noun, ־וֹת for a feminine one) goes without saying; any other is shown.
  const plural = noun && !usualPlural(gender, w.plural) ? w.plural : null;
  const other = gender && otherGenderEnding(gender, plural) ? text.otherEnding[gender] : null;
  return (
    <div className="word-about">
      {(gender || w.translation) && (
        <div className="word-line">
          {gender && <NounIcon gender={gender} number="sg" label={text.gender[gender]} />}
          {w.translation && <p lang={written.attr(w)}>{withoutEmoji(w.translation)}</p>}
        </div>
      )}
      {plural && (
        <div className="word-line">
          <NounIcon gender={gender} number="pl" label={[text.pluralShort, gender && text.gender[gender]].filter(Boolean).join(' ')} />
          <bdi dir="rtl" lang="he" className="text-[1.2rem] leading-snug">
            {plural}
          </bdi>
        </div>
      )}
      {other && (
        <p className="other-ending text-sm">
          <HebrewInText text={other} />
        </p>
      )}
    </div>
  );
}

/** A word's pattern; one on the wheel links to its page. */
function PatternLink({ word, navigate }: { word: WordView; navigate?: Navigate }) {
  const note = patternNote(word, useText());
  const shape = shapeOfWord(word);
  if (!note) return null;
  if (!shape) return <span className="mr-3">{note}</span>;
  return (
    <Link to={{ name: 'mishkal', id: shape.id }} navigate={navigate} className="text-link mr-3">
      <bdi dir="rtl" lang="he" className="text-[1.15em] leading-none text-ink">
        {shape.template}
      </bdi>
      {` ${note}`}
    </Link>
  );
}

/**
 * One word of a root: the word on the right edge, where Hebrew starts, with its handwriting under it; on the left its meaning, a noun's gender and
 * unusual plural, its pattern and its Pealim page. With `root` (on a pattern's page, where the pattern is the page
 * itself) the card links to the word's root instead of the pattern, the one place where letters are coloured.
 */
export default function WordCard({ word: w, navigate, root }: {
  word: WordView;
  navigate?: Navigate;
  root?: { key: string; root: string };
}) {
  return (
    <li className="word">
      <div className="word-name" dir="rtl" lang="he">
        <span className="block">{w.lemma}</span>
        <span className="hand block">{plain(w.lemma)}</span>
      </div>
      <WordAbout word={w} />
      <p className="word-links">
        {root ? (
          <Link to={rootRoute(root.key)} navigate={navigate} className="text-link mr-3">
            <RootLetters radicals={rootRadicals(root.root)} className="text-[1.15em] leading-none" />
          </Link>
        ) : (
          <PatternLink word={w} navigate={navigate} />
        )}
        {w.sourceUrl && <SourceLink href={w.sourceUrl} />}
      </p>
    </li>
  );
}
