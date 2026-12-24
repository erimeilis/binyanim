import type { CSSProperties } from 'react';
import { ACTION_NOUN_PATTERN, PART_OF_SPEECH } from '../../../content/mishkalim';
import { TEXT, type Text } from '../../../content/text';
import type { WordView } from '../../shared/types';
import { useDataLang, useText } from '../lang';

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
export function groupWords(words: readonly WordView[], text: Text['words'] = TEXT.en.words): { pos: string | null; title: string; words: WordView[] }[] {
  const known = new Set(PART_OF_SPEECH.map((p) => p.pos));
  const groups: { pos: string | null; title: string; words: WordView[] }[] = PART_OF_SPEECH.map((p) => ({
    pos: p.pos,
    title: text.pos[p.pos as keyof typeof text.pos],
    words: words.filter((w) => w.pos === p.pos),
  }));
  groups.push({ pos: null, title: text.other, words: words.filter((w) => w.pos === null || !known.has(w.pos)) });
  return groups.filter((g) => g.words.length > 0);
}

/** "kittul pattern · Pi'el action-noun pattern": what a word's pattern says, when it has one. */
function patternNote(w: WordView, text: Text): string | null {
  if (!w.pattern) return null;
  const binyan = w.patternKey ? ACTION_NOUN_PATTERN[w.patternKey] : undefined;
  const pattern = text.words.pattern(w.pattern);
  return binyan ? `${pattern} · ${text.words.actionNouns(text.binyan[binyan].name)}` : pattern;
}

/** Nouns, adjectives, adverbs, … built on the same root, below the menorah. Nothing when the root has none. */
export default function RootWords({ words }: { words: readonly WordView[] }) {
  const text = useText();
  const written = useDataLang();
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
            {g.words.map((w) => {
              const note = patternNote(w, text);
              return (
                <li key={w.slug}>
                  <span className="text-[1.55rem] leading-snug" dir="rtl" lang="he">
                    {w.lemma}
                  </span>
                  {/* Only a noun has one gender; an adjective takes every gender, whatever its page line says. */}
                  {w.gender && w.pos === 'noun' && (
                    <span className="ml-3 text-sm text-muted" title={text.words.gender[w.gender]}>
                      {text.words.genderShort[w.gender]}
                    </span>
                  )}
                  {w.translation && <p lang={written.attr(w)}>{w.translation}</p>}
                  <p className="text-[0.9375rem] text-muted">
                    {note && <span className="mr-3">{note}</span>}
                    {w.sourceUrl && (
                      <a href={w.sourceUrl} target="_blank" rel="noopener" className="text-link">
                        Pealim
                      </a>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
