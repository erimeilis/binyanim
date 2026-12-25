import type { CSSProperties, ReactNode } from 'react';
import type { Pos } from '@/content/mishkalim';

/**
 * Each part of speech's colour, a token of styles.css: its heading, and a light wash behind its words. The common ones
 * sit far apart on the colour wheel (rose verbs, blue nouns, amber adjectives, green adverbs, fuchsia prepositions).
 */
const TONE: Readonly<Record<Pos | 'verb', string>> = {
  verb: '--verb',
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
export const toneOf = (pos: Pos | 'verb' | null): string => (pos ? TONE[pos] : '--other');

/** The words of one part of speech (null: unknown): a softly tinted panel with its name, their number, and a card for each. */
export default function WordPanel({ pos, title, count, heading: Heading = 'h2', children }: {
  pos: Pos | 'verb' | null;
  title: string;
  count: number;
  heading?: 'h2' | 'h3';
  children: ReactNode;
}) {
  return (
    <section data-pos={pos} className="tone space-y-5" style={{ '--tone': `var(${toneOf(pos)})` } as CSSProperties}>
      <Heading>
        {title} <span className="text-base">({count})</span>
      </Heading>
      <ul className="entries">{children}</ul>
    </section>
  );
}
