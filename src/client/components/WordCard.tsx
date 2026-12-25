import { ACTION_NOUN_PATTERN } from '../../../content/mishkalim';
import { shapeOfWord } from '../../../content/shapes';
import type { Text } from '../../../content/text';
import { plain, rootRadicals } from '../../shared/hebrew';
import { otherGenderEnding, usualPlural } from '../../shared/plural';
import type { FormSlot, WordView } from '../../shared/types';
import { withoutEmoji } from '../../shared/withoutEmoji';
import { useDataLang, useText } from '../lang';
import type { Navigate } from '../router';
import HebrewInText from './HebrewInText';
import Link from './Link';
import PersonIcon from './PersonIcon';
import RootLetters from './RootLetters';
import SourceLink from './SourceLink';

/** "kittul pattern · Pi'el action-noun pattern": what a word's pattern says, when it has one. */
function patternNote(w: WordView, text: Text): string | null {
  if (!w.pattern) return null;
  const binyan = w.patternKey ? ACTION_NOUN_PATTERN[w.patternKey] : undefined;
  const pattern = text.words.pattern(w.pattern);
  return binyan ? `${pattern} · ${text.words.actionNouns(text.binyan[binyan].name)}` : pattern;
}

/** The verb forms' icon for a noun's gender and number, named for a screen reader and on hover. */
function NounIcon({ gender, number, label }: { gender: WordView['gender']; number: 's' | 'p'; label: string }) {
  const g = gender === 'masculine' ? 'm' : gender === 'feminine' ? 'f' : '';
  return (
    <span role="img" aria-label={label} title={label} className="noun-icon">
      <PersonIcon slot={`present.${g}${number}` as FormSlot} size="size-6" />
    </span>
  );
}

/**
 * One word of a root: the word on the right edge, where Hebrew starts, with its handwriting under it; on the left its meaning, a noun's gender and
 * unusual plural, its pattern and its Pealim page. A pattern on the wheel links to its page. With `root` (on a pattern's page)
 * the card links to the word's root instead, the one place where letters are coloured.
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
  const gender = noun ? w.gender : null;
  // The usual plural (־ִים for a masculine noun, ־וֹת for a feminine one) goes without saying; any other is shown.
  const plural = noun && !usualPlural(gender, w.plural) ? w.plural : null;
  const other = gender && otherGenderEnding(gender, plural) ? text.words.otherEnding[gender] : null;
  return (
    <li className="word">
      <div className="word-name" dir="rtl" lang="he">
        <span className="block">{w.lemma}</span>
        <span className="hand block">{plain(w.lemma)}</span>
      </div>
      <div className="word-about">
        {(gender || w.translation) && (
          <div className="word-line">
            {gender && <NounIcon gender={gender} number="s" label={text.words.gender[gender]} />}
            {w.translation && <p lang={written.attr(w)}>{withoutEmoji(w.translation)}</p>}
          </div>
        )}
        {plural && (
          <div className="word-line">
            <NounIcon gender={gender} number="p" label={[text.words.pluralShort, gender && text.words.gender[gender]].filter(Boolean).join(' ')} />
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
      <p className="word-links">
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
            <RootLetters radicals={rootRadicals(root.root)} className="text-[1.15em] leading-none" />
          </Link>
        )}
        {w.sourceUrl && <SourceLink href={w.sourceUrl} />}
      </p>
    </li>
  );
}
