import { ACTION_NOUN_PATTERN, PART_OF_SPEECH } from '../../../content/mishkalim';
import { TEXT, type Text } from '../../../content/text';
import type { WordView } from '../../shared/types';
import { useDataLang, useText } from '../lang';

/**
 * Each part of speech's tint: its heading, and a light wash on its cards. The common ones sit far apart on the colour
 * wheel (blue nouns, amber adjectives, green adverbs, fuchsia prepositions) and clear of the gender colours' indigo
 * and rose; the full class names are written out so Tailwind keeps them.
 */
const TONE: Record<string, { heading: string; card: string }> = {
  noun: { heading: 'text-blue-700 dark:text-blue-300', card: 'bg-blue-100 dark:bg-blue-400/[0.12]' },
  adjective: { heading: 'text-amber-700 dark:text-amber-300', card: 'bg-amber-100 dark:bg-amber-400/[0.12]' },
  adverb: { heading: 'text-emerald-700 dark:text-emerald-300', card: 'bg-emerald-100 dark:bg-emerald-400/[0.12]' },
  preposition: { heading: 'text-fuchsia-700 dark:text-fuchsia-300', card: 'bg-fuchsia-100 dark:bg-fuchsia-400/[0.12]' },
  conjunction: { heading: 'text-cyan-700 dark:text-cyan-300', card: 'bg-cyan-100 dark:bg-cyan-400/[0.12]' },
  'cardinal numeral': { heading: 'text-orange-700 dark:text-orange-300', card: 'bg-orange-100 dark:bg-orange-400/[0.12]' },
  'ordinal numeral': { heading: 'text-orange-700 dark:text-orange-300', card: 'bg-orange-100 dark:bg-orange-400/[0.12]' },
  pronoun: { heading: 'text-violet-700 dark:text-violet-300', card: 'bg-violet-100 dark:bg-violet-400/[0.12]' },
  interjection: { heading: 'text-lime-700 dark:text-lime-300', card: 'bg-lime-100 dark:bg-lime-400/[0.12]' },
};
const OTHER_TONE = { heading: 'text-stone-600 dark:text-stone-300', card: 'bg-stone-100 dark:bg-stone-800/80' };
export const toneOf = (pos: string | null) => (pos !== null && TONE[pos]) || OTHER_TONE;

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
    <section aria-labelledby="root-words-title" className="space-y-4">
      <h2 id="root-words-title" className="text-xl font-semibold">
        {text.words.heading} <span className="text-base font-normal text-stone-600 dark:text-stone-300">({words.length})</span>
      </h2>
      {groupWords(words, text.words).map((g) => (
        <div key={g.title} className="space-y-2">
          <h3 className={`text-sm font-semibold uppercase tracking-wide ${toneOf(g.pos).heading}`}>
            {g.title} <span className="font-normal">({g.words.length})</span>
          </h3>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {g.words.map((w) => {
              const note = patternNote(w, text);
              return (
                <li key={w.slug} className={`rounded-xl px-3 py-2 ${toneOf(g.pos).card}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-2xl" dir="rtl" lang="he">
                      {w.lemma}
                    </span>
                    {/* Only a noun has one gender; an adjective takes every gender, whatever its page line says. */}
                    {w.gender && w.pos === 'noun' && (
                      <span className="text-xs text-stone-600 dark:text-stone-300" title={text.words.gender[w.gender]}>
                        {text.words.genderShort[w.gender]}
                      </span>
                    )}
                  </div>
                  {w.translation && <p lang={written.attr(w)} className="text-sm">{w.translation}</p>}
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
