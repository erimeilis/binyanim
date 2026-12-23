import { readFileSync } from 'node:fs';
import type { BuildResult } from '../../scripts/sync/build-rows';
import { buildWords, type WordEntry, type WordRow } from '../../scripts/sync/build-words';
import { emptyReport, WORD_SOURCE } from '../../scripts/sync/meanings';
import { parseWordPage } from '../../scripts/sync/word-page';

/** The fixture words (test/fixtures/word-entries.json and word-<slug>.html) of the roots a build produced; `source`: their meanings in other languages. */
export function fixtureWords(result: BuildResult, source = WORD_SOURCE): WordRow[] {
  const entries: WordEntry[] = JSON.parse(readFileSync('test/fixtures/word-entries.json', 'utf8'));
  const pages = new Map(entries.map((e) => [e.slug, parseWordPage(readFileSync(`test/fixtures/word-${e.slug}.html`, 'utf8'))]));
  return buildWords(entries, pages, new Set(result.roots.map((r) => r.key)), emptyReport(), source);
}
