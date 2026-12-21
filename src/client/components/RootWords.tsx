import { BINYANIM } from '../../../content/binyanim';
import { ACTION_NOUN_PATTERN, PART_OF_SPEECH } from '../../../content/mishkalim';
import type { WordView } from '../../shared/types';

const GENDER = { masculine: 'm.', feminine: 'f.' } as const;

/**
 * Each part of speech's tint: its heading, and its cards' background and edge. Hues stay clear of the gender
 * colours (indigo, rose); the full class names are written out so Tailwind keeps them.
 */
const TONE: Record<string, { heading: string; card: string }> = {
  noun: { heading: 'text-sky-700 dark:text-sky-300', card: 'border-sky-400 bg-sky-50 dark:border-sky-500 dark:bg-sky-950/50' },
  adjective: { heading: 'text-emerald-700 dark:text-emerald-300', card: 'border-emerald-400 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/50' },
  adverb: { heading: 'text-amber-700 dark:text-amber-300', card: 'border-amber-400 bg-amber-50 dark:border-amber-500 dark:bg-amber-950/50' },
  preposition: { heading: 'text-violet-700 dark:text-violet-300', card: 'border-violet-400 bg-violet-50 dark:border-violet-500 dark:bg-violet-950/50' },
  pronoun: { heading: 'text-cyan-700 dark:text-cyan-300', card: 'border-cyan-400 bg-cyan-50 dark:border-cyan-500 dark:bg-cyan-950/50' },
  conjunction: { heading: 'text-lime-700 dark:text-lime-300', card: 'border-lime-400 bg-lime-50 dark:border-lime-500 dark:bg-lime-950/50' },
  'cardinal numeral': { heading: 'text-orange-700 dark:text-orange-300', card: 'border-orange-400 bg-orange-50 dark:border-orange-500 dark:bg-orange-950/50' },
  'ordinal numeral': { heading: 'text-orange-700 dark:text-orange-300', card: 'border-orange-400 bg-orange-50 dark:border-orange-500 dark:bg-orange-950/50' },
  interjection: { heading: 'text-fuchsia-700 dark:text-fuchsia-300', card: 'border-fuchsia-400 bg-fuchsia-50 dark:border-fuchsia-500 dark:bg-fuchsia-950/50' },
};
const OTHER_TONE = { heading: 'text-stone-600 dark:text-stone-300', card: 'border-stone-300 bg-stone-100 dark:border-stone-600 dark:bg-stone-800/80' };
export const toneOf = (pos: string | null) => (pos !== null && TONE[pos]) || OTHER_TONE;

/** The words grouped under their part of speech, in PART_OF_SPEECH order; any other or unknown one goes last (pos null). */
export function groupWords(words: readonly WordView[]): { pos: string | null; title: string; words: WordView[] }[] {
  const known = new Set(PART_OF_SPEECH.map((p) => p.pos));
  const groups: { pos: string | null; title: string; words: WordView[] }[] = PART_OF_SPEECH.map((p) => ({
    pos: p.pos,
    title: p.title,
    words: words.filter((w) => w.pos === p.pos),
  }));
  groups.push({ pos: null, title: 'Other words', words: words.filter((w) => w.pos === null || !known.has(w.pos)) });
  return groups.filter((g) => g.words.length > 0);
}

/** "kittul pattern · Pi'el action-noun pattern": what a word's pattern says, when it has one. */
function patternNote(w: WordView): string | null {
  if (!w.pattern) return null;
  const binyan = w.patternKey ? ACTION_NOUN_PATTERN[w.patternKey] : undefined;
  const name = binyan ? BINYANIM.find((b) => b.id === binyan)?.name : undefined;
  return name ? `${w.pattern} pattern · ${name} action nouns` : `${w.pattern} pattern`;
}

/** Nouns, adjectives, adverbs, … built on the same root, below the menorah. Nothing when the root has none. */
export default function RootWords({ words }: { words: readonly WordView[] }) {
  if (words.length === 0) return null;
  return (
    <section aria-labelledby="root-words-title" className="space-y-4">
      <h2 id="root-words-title" className="text-xl font-semibold">
        Words with this root <span className="text-base font-normal text-stone-600 dark:text-stone-300">({words.length})</span>
      </h2>
      {groupWords(words).map((g) => (
        <div key={g.title} className="space-y-2">
          <h3 className={`text-sm font-semibold uppercase tracking-wide ${toneOf(g.pos).heading}`}>
            {g.title} <span className="font-normal">({g.words.length})</span>
          </h3>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {g.words.map((w) => {
              const note = patternNote(w);
              return (
                <li key={w.slug} className={`rounded-xl border-l-4 px-3 py-2 ${toneOf(g.pos).card}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-2xl" dir="rtl" lang="he">
                      {w.lemma}
                    </span>
                    {/* Only a noun has one gender; an adjective takes every gender, whatever its page line says. */}
                    {w.gender && w.pos === 'noun' && (
                      <span className="text-xs text-stone-600 dark:text-stone-300" title={w.gender}>
                        {GENDER[w.gender]}
                      </span>
                    )}
                  </div>
                  {w.translation && <p className="text-sm">{w.translation}</p>}
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-stone-600 dark:text-stone-300">
                    {note && <span>{note}</span>}
                    {w.sourceUrl && (
                      <a href={w.sourceUrl} target="_blank" rel="noopener" className="underline">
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
