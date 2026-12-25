import { columnIn } from '@/src/shared/columns';
import type { Lang } from '@/src/shared/lang';
import type { Fallback, WordView } from '@/src/shared/types';

/**
 * SQL for a row's meaning in a language, as `name`, and for `english`: whether it is the English one for want of a
 * translation (0 or 1). `table` is the alias with its dot.
 */
export function meaningColumns(lang: Lang, table = '', name = 'translation'): string {
  const english = `${table}translation`;
  if (lang === 'en') return `${english} AS ${name}, 0 AS english`;
  const own = table + columnIn('translation', lang);
  return `COALESCE(${own}, ${english}) AS ${name}, (${own} IS NULL AND ${english} IS NOT NULL) AS english`;
}

/** The columns of a word as the site shows it; one whose Pealim page is gone has no link to it. */
export const wordColumns = (lang: Lang, table = ''): string =>
  `${table}slug, ${table}lemma, ${meaningColumns(lang, table)}, ${table}pos, ${table}gender, ${table}pattern, ${table}pattern_key AS patternKey,
   ${table}plural, IIF(${table}page_missing, NULL, ${table}source_url) AS sourceUrl`;
export type WordRow = Omit<WordView, 'english'> & Marked;

export const JOIN_WORD_ROOT = 'JOIN roots r ON r.version = w.version AND r.key = w.root_key';
export const JOIN_VERB_ROOT = 'JOIN roots r ON r.version = v.version AND r.key = v.root_key';

/** A row with the `english` of meaningColumns. */
export interface Marked { english: number | null }
/** Such a row as the API gives it: the mark is there only when it holds. */
export function unmarked<R extends Marked>({ english, ...row }: R): Omit<R, 'english'> & Fallback {
  return english ? { ...row, english: true } : row;
}
