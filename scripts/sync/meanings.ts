import type { Meanings } from '../../content/meanings/types';
import { VERB_MEANINGS } from '../../content/meanings/verbs';
import { WORD_MEANINGS } from '../../content/meanings/words';
import { TEXT } from '../../content/text';
import type { Lang } from '../../src/shared/lang';

/** The languages whose meanings are written in content/meanings. */
export type OtherLang = Exclude<Lang, 'en'>;
export type Translated = Record<OtherLang, string | null>;

/** Keys of content/meanings that need work: with no entry, or written for another English meaning. */
export interface MeaningReport { missing: string[]; stale: string[] }
export const emptyReport = (): MeaningReport => ({ missing: [], stale: [] });

export const VERB_SOURCE: Meanings = VERB_MEANINGS;
export const WORD_SOURCE: Meanings = WORD_MEANINGS;

/** An English meaning in the other languages. A stale entry is still used: an old translation beats English. */
export function translate(key: string, english: string | null, source: Meanings, report: MeaningReport): Translated {
  if (english === null) return { uk: null, ro: null };
  const entry = Object.hasOwn(source, key) ? source[key] : undefined;
  if (!entry) {
    report.missing.push(key);
    return { uk: null, ro: null };
  }
  if (entry.en !== english) report.stale.push(key);
  return { uk: entry.uk, ro: entry.ro };
}

/** A verb's meaning in the other languages; a passive Hebrew barely uses gets a line made from its active verb. */
export function translateVerb(
  verb: { slug: string; voice: 'active' | 'passive'; english: string | null; rare: boolean; activeLemma: string; activeEnglish: string | null },
  source: Meanings,
  report: MeaningReport,
): Translated {
  if (!verb.rare) return translate(`${verb.slug}:${verb.voice}`, verb.english, source, report);
  // The active verb reports its own gap, so it is not listed twice.
  const active = translate(`${verb.slug}:active`, verb.activeEnglish, source, emptyReport());
  const line = (lang: OtherLang) =>
    verb.activeEnglish !== null && active[lang] === null ? null : TEXT[lang].meaning.rarelyUsed(verb.activeLemma, active[lang]);
  return { uk: line('uk'), ro: line('ro') };
}

/** The sync report's lines on meanings: one per key, then the totals. */
export function meaningLines(kind: 'verb' | 'word', report: MeaningReport): string[] {
  const file = `content/meanings/${kind}s.ts`;
  return [
    ...report.missing.map((key) => `no uk/ro meaning ${key}: add it to ${file}`),
    ...report.stale.map((key) => `stale meaning ${key}: its English has changed, check it in ${file}`),
    `${kind} meanings without uk/ro: ${report.missing.length}, stale: ${report.stale.length}`,
  ];
}
