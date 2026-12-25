import { found } from '@/src/shared/found';
import { noteLicence, noteModels } from '@/src/breakdown/breakdown';
import { rootRadicals } from '@/src/shared/hebrew';
import type { BuildResult, PealimEntry } from './build-rows';
import type { WordRow } from './build-words';
import type { PageCount, Skipped } from './load-pages';
import { meaningLines, type MeaningReport } from './meanings';
import { withRadicals, type PealimPage } from './pealim-page';
import { sameMeaningLines } from './same-meaning';

/** What a sync read and built, for the person who started it. */
export interface SyncResult {
  build: BuildResult;
  entries: readonly PealimEntry[];
  pages: ReadonlyMap<string, PealimPage>;
  skipped: readonly Skipped[];
  verbPages: PageCount;
  words: readonly WordRow[];
  wordMeanings: MeaningReport;
  wordPages: PageCount;
}

/** Each sentence Pealim writes on a root: how many roots have it, what it licenses, and how many forms it explained. */
function noteLines({ entries, pages, build }: SyncResult): string[] {
  const uses = entries.flatMap((entry) => {
    const radicals = rootRadicals(entry.root).length;
    return withRadicals(pages.get(entry.slug)?.rootNotes ?? [], radicals).map((note) => ({ note, radicals, root: entry.root }));
  });
  const notes = [...Map.groupBy(uses, ({ note }) => note.text)].map(([text, group]) => {
    const { note, radicals } = found(group[0], text);
    return {
      text,
      roots: new Set(group.map(({ root }) => root)).size,
      licence: [...noteLicence(note, radicals), ...noteModels(note, radicals)],
      forms: build.noteCoverage.get(text) ?? { forms: 0, explained: 0 },
    };
  });
  return [
    ...notes.map(({ text, roots, licence, forms }) =>
      `note "${text}": roots ${roots}, licenses ${licence.join('/') || 'nothing'}, explained ${forms.explained}/${forms.forms}`),
    `notes that license nothing: ${notes.filter(({ licence }) => licence.length === 0).length}`,
  ];
}

const binyanLines = ({ verbs, coverage }: BuildResult): string[] =>
  Object.entries(coverage).map(([binyan, { forms, explained }]) => {
    const count = verbs.filter((v) => v.binyan === binyan).length;
    const percent = forms === 0 ? 0 : Math.round((100 * explained) / forms);
    return `${binyan}: verbs ${count}, forms ${forms}, explained ${explained} (${percent}%)`;
  });

export function reportLines(result: SyncResult): string[] {
  const { build, skipped, words, verbPages, wordPages } = result;
  const described = words.filter((w) => w.pos !== null).length;
  return [
    ...binyanLines(build),
    ...noteLines(result),
    ...skipped.map((s) => `skipped ${s.slug}: ${s.reason}`),
    ...build.untranslated.map((slug) => `no passive translation ${slug}: add it to content/passive-translations.ts`),
    `passive verbs without a translation: ${build.untranslated.length}`,
    ...meaningLines('verb', build.meanings),
    ...meaningLines('word', result.wordMeanings),
    ...sameMeaningLines(build.verbs),
    `pages fetched ${verbPages.fetched}, cached ${verbPages.cached}`,
    `words ${words.length} (${described} with a part of speech); word pages fetched ${wordPages.fetched}, cached ${wordPages.cached}`,
  ];
}
