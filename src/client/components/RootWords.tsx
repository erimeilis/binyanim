import type { CSSProperties } from 'react';
import { PART_OF_SPEECH } from '../../../content/mishkalim';
import { TEXT, type Text } from '../../../content/text';
import type { WordView } from '../../shared/types';
import { useText } from '../lang';
import type { Navigate } from '../router';
import WordCard from './WordCard';

/**
 * Each part of speech's colour, a token of styles.css: its heading, and a light wash behind its words. The common ones
 * sit far apart on the colour wheel (blue nouns, amber adjectives, green adverbs, fuchsia prepositions).
 */
const TONE: Record<string, string> = {
  noun: '--noun',
  adjective: '--adjective',
  adverb: '--adverb',
  preposition: '--preposition',
  conjunction: '--conjunction',
  'cardinal numeral': '--numeral',
  'ordinal numeral': '--numeral',
  pronoun: '--pronoun',
  interjection: '--interjection',
};
export const toneOf = (pos: string | null): string => (pos !== null && TONE[pos]) || '--other';

/** The words grouped under their part of speech, in PART_OF_SPEECH order; any other or unknown one goes last (pos null). */
export function groupWords<W extends WordView>(words: readonly W[], text: Text['words'] = TEXT.en.words): { pos: string | null; title: string; words: W[] }[] {
  const known = new Set(PART_OF_SPEECH.map((p) => p.pos));
  const groups: { pos: string | null; title: string; words: W[] }[] = PART_OF_SPEECH.map((p) => ({
    pos: p.pos,
    title: text.pos[p.pos as keyof typeof text.pos],
    words: words.filter((w) => w.pos === p.pos),
  }));
  groups.push({ pos: null, title: text.other, words: words.filter((w) => w.pos === null || !known.has(w.pos)) });
  return groups.filter((g) => g.words.length > 0);
}

/** Nouns, adjectives, adverbs, … built on the same root, below the menorah. Nothing when the root has none. */
export default function RootWords({ words, navigate }: { words: readonly WordView[]; navigate?: Navigate }) {
  const text = useText();
  if (words.length === 0) return null;
  return (
    <section aria-labelledby="root-words-title" className="mt-16 space-y-5">
      <h2 id="root-words-title" className="section-title mb-7">
        {text.words.heading} <span className="text-base text-muted">({words.length})</span>
      </h2>
      {groupWords(words, text.words).map((g) => (
        <div key={g.title} data-pos={g.pos} className="tone space-y-5" style={{ '--tone': `var(${toneOf(g.pos)})` } as CSSProperties}>
          <h3>
            {g.title} <span className="text-base">({g.words.length})</span>
          </h3>
          <ul className="entries">
            {g.words.map((w) => (
              <WordCard key={w.slug} word={w} navigate={navigate} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
