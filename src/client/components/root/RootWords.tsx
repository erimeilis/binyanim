import { PARTS_OF_SPEECH, type Pos } from '@/content/mishkalim';
import { TEXT, type Text } from '@/content/text';
import type { WordView } from '@/src/shared/types';
import { useText } from '@/src/client/lang';
import type { Navigate } from '@/src/client/router';
import WordCard from './WordCard';
import WordPanel from './WordPanel';

interface WordGroup<W> { pos: Pos | null; title: string; words: W[] }

/** The words grouped under their part of speech, in PARTS_OF_SPEECH order; any other or unknown one goes last (pos null). */
export function groupWords<W extends WordView>(words: readonly W[], text: Text['words'] = TEXT.en.words): WordGroup<W>[] {
  const known = new Set<string>(PARTS_OF_SPEECH);
  const groups: WordGroup<W>[] = [
    ...PARTS_OF_SPEECH.map((pos) => ({ pos, title: text.pos[pos], words: words.filter((w) => w.pos === pos) })),
    { pos: null, title: text.other, words: words.filter((w) => w.pos === null || !known.has(w.pos)) },
  ];
  return groups.filter((g) => g.words.length > 0);
}

/** Words in a panel for each part of speech. With `rootOf` their cards link to their roots (see WordCard). */
export function WordGroups<W extends WordView>({ words, heading, rootOf, navigate }: {
  words: readonly W[];
  heading?: 'h2' | 'h3';
  rootOf?: (word: W) => { key: string; root: string };
  navigate?: Navigate;
}) {
  const text = useText().words;
  return groupWords(words, text).map((g) => (
    <WordPanel key={g.title} pos={g.pos} title={g.title} count={g.words.length} heading={heading}>
      {g.words.map((w) => (
        <WordCard key={w.slug} word={w} navigate={navigate} root={rootOf?.(w)} />
      ))}
    </WordPanel>
  ));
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
      <WordGroups words={words} heading="h3" navigate={navigate} />
    </section>
  );
}
