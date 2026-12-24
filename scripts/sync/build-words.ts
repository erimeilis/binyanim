import { rootKey } from '../../src/shared/hebrew';
import { withoutGrammarLabels } from './build-rows';
import { emptyReport, translate, WORD_SOURCE, type MeaningReport, type Translated } from './meanings';
import type { WordPage } from './word-page';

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
export type KnownWordPage = WordPage & { missing?: 404 | 410 };

export interface WordRow {
  slug: string;
  rootKey: string;
  lemma: string;
  translation: string | null;
  pos: string | null;
  gender: WordPage['gender'];
  pattern: string | null;
  patternKey: string | null;
  /** A noun's plural, from its page. */
  plural: string | null;
  sourceUrl: string;
  /** The Pealim page answered 404/410: the word is kept, without a link to it. */
  pageMissing: boolean;
  /** The meaning in the other languages; null where content/meanings has none yet. */
  meanings: Translated;
}

const nfc = (s: string): string => s.normalize('NFC');

/** The key of the root a word entry belongs to (the same key the site's roots use). */
export const wordRootKey = (entry: WordEntry): string => rootKey(nfc(entry.root));

/**
 * One row per word whose root is on the site (`rootKeys`). The part of speech, gender and pattern come from the word's
 * Pealim page; without a page, Pealim's own "adjective" label is still used. `report` collects the meanings missing or
 * stale in the other languages.
 */
export function buildWords(
  entries: WordEntry[], pages: Map<string, KnownWordPage>, rootKeys: Set<string>,
  report: MeaningReport = emptyReport(), source = WORD_SOURCE,
): WordRow[] {
  const rows: WordRow[] = [];
  for (const e of entries) {
    const key = wordRootKey(e);
    if (!rootKeys.has(key)) continue;
    const page = pages.get(e.slug);
    const translation = withoutGrammarLabels(e.translation) || null;
    rows.push({
      slug: e.slug,
      rootKey: key,
      lemma: nfc(e.lemma),
      translation,
      pos: page?.pos ?? (e.kind === 'adjective' ? 'adjective' : null),
      gender: page?.gender ?? null,
      pattern: page?.pattern ?? null,
      patternKey: page?.patternKey ?? null,
      plural: page?.plural ?? null,
      sourceUrl: e.sourceUrl,
      pageMissing: page?.missing !== undefined,
      meanings: translate(e.slug, translation, source, report),
    });
  }
  return rows;
}
