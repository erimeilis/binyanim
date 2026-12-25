import { nfc, plain, rootKey } from '@/src/shared/hebrew';
import { searchWordsOrNull } from '@/src/shared/searchWords';
import { withoutGrammarLabels } from './build-rows';
import { inEachLang, translate, WORD_SOURCE, type Translated } from './meanings';
import { EMPTY_WORD_PAGE, type MissingStatus, type WordPage } from './word-page';

/** A non-verb Pealim entry with a root: a noun, adjective, adverb, … */
export interface WordEntry {
  slug: string;
  root: string;
  lemma: string;
  translation: string;
  sourceUrl: string;
  /** Pealim's own coarse label: "adjective" or "other". */
  kind: string | null;
}

/** What the sync knows of a word's page: what it says, or that it answered 404/410 (`missing`). */
export type KnownWordPage = WordPage & { missing?: MissingStatus };

export interface WordRow extends WordPage {
  slug: string;
  rootKey: string;
  lemma: string;
  /** The spelling without points a search looks in, and the words of the meanings (null without one). */
  lemmaPlain: string;
  translationWords: string | null;
  meaningWords: Translated;
  translation: string | null;
  sourceUrl: string;
  /** The Pealim page answered 404/410: the word is kept, without a link to it. */
  pageMissing: boolean;
  /** The meaning in the other languages; null where content/meanings has none yet. */
  meanings: Translated;
}

/** The search spellings of a word, from its lemma and meanings. */
export const searchColumns = (lemma: string, translation: string | null, meanings: Translated): Pick<WordRow, 'lemmaPlain' | 'translationWords' | 'meaningWords'> => ({
  lemmaPlain: plain(lemma),
  translationWords: searchWordsOrNull(translation, 'en'),
  meaningWords: inEachLang((lang) => searchWordsOrNull(meanings[lang], lang)),
});

/** The key of the root a word entry belongs to (the same key the site's roots use). */
export const wordRootKey = (entry: WordEntry): string => rootKey(entry.root);

/**
 * One row per word whose root is on the site (`rootKeys`). The part of speech, gender and pattern come from the word's
 * Pealim page; without a page, Pealim's own "adjective" label is still used.
 */
export function buildWords(entries: WordEntry[], pages: Map<string, KnownWordPage>, rootKeys: Set<string>, source = WORD_SOURCE): WordRow[] {
  return entries.filter((e) => rootKeys.has(wordRootKey(e))).map((e) => {
    const { missing, ...page }: KnownWordPage = pages.get(e.slug) ?? EMPTY_WORD_PAGE;
    const lemma = nfc(e.lemma);
    const translation = withoutGrammarLabels(e.translation) || null;
    const meanings = translate(e.slug, translation, source);
    return {
      slug: e.slug,
      rootKey: wordRootKey(e),
      lemma,
      translation,
      ...searchColumns(lemma, translation, meanings),
      ...page,
      pos: page.pos ?? (e.kind === 'adjective' ? 'adjective' : null),
      sourceUrl: e.sourceUrl,
      pageMissing: missing !== undefined,
      meanings,
    };
  });
}
