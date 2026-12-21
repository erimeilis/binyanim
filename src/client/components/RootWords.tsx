import { BINYANIM } from '../../../content/binyanim';
import { ACTION_NOUN_PATTERN, PART_OF_SPEECH } from '../../../content/mishkalim';
import type { WordView } from '../../shared/types';

const GENDER = { masculine: 'm.', feminine: 'f.' } as const;

/** The words grouped under their part of speech, in PART_OF_SPEECH order; any other or unknown one goes last. */
export function groupWords(words: readonly WordView[]): { title: string; words: WordView[] }[] {
  const known = new Set(PART_OF_SPEECH.map((p) => p.pos));
  const groups = PART_OF_SPEECH.map((p) => ({ title: p.title, words: words.filter((w) => w.pos === p.pos) }));
  groups.push({ title: 'Other words', words: words.filter((w) => w.pos === null || !known.has(w.pos)) });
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
          <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-600 dark:text-stone-300">
            {g.title} <span className="font-normal">({g.words.length})</span>
          </h3>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {g.words.map((w) => {
              const note = patternNote(w);
              return (
                <li key={w.slug} className="rounded-xl bg-stone-100 px-3 py-2 dark:bg-stone-800/80">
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
