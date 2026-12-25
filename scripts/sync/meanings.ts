import type { Meanings } from '@/content/meanings/types';
import { VERB_MEANINGS } from '@/content/meanings/verbs';
import { WORD_MEANINGS } from '@/content/meanings/words';
import { TEXT } from '@/content/text';
import type { OtherLang } from '@/src/shared/lang';
import type { Voice } from '@/src/shared/types';
import { verbRef } from '@/src/shared/verbRef';

/** Something of a verb or a word (its meaning, the words of it) in each language besides English. */
export type Translated = Record<OtherLang, string | null>;
export const inEachLang = (of: (lang: OtherLang) => string | null): Translated => ({ uk: of('uk'), ro: of('ro') });

export const VERB_SOURCE: Meanings = VERB_MEANINGS;
export const WORD_SOURCE: Meanings = WORD_MEANINGS;

/** The entry of a key; `hasOwn`, so that no key names something of the object itself ("constructor"). */
const entryOf = (source: Meanings, key: string) => (Object.hasOwn(source, key) ? source[key] : undefined);

/** An English meaning in the other languages. A stale entry is still used: an old translation beats English. */
export function translate(key: string, english: string | null, source: Meanings): Translated {
  const entry = english === null ? undefined : entryOf(source, key);
  return inEachLang((lang) => entry?.[lang] ?? null);
}

/** A verb as its translation needs it. `rare`: a passive Hebrew barely uses, which gets a line made from its active verb. */
interface VerbToTranslate { slug: string; voice: Voice; english: string | null; rare: boolean; active: { lemma: string; english: string | null } }

export function translateVerb({ slug, voice, english, rare, active }: VerbToTranslate, source: Meanings): Translated {
  if (!rare) return translate(verbRef(slug, voice), english, source);
  const meaning = translate(verbRef(slug, 'active'), active.english, source);
  return inEachLang((lang) =>
    active.english !== null && meaning[lang] === null ? null : TEXT[lang].meaning.rarelyUsed(active.lemma, meaning[lang]));
}

/** Keys of content/meanings that need work: with no entry, or written for another English meaning. */
export interface MeaningReport { missing: string[]; stale: string[] }

export function meaningReport(items: readonly { key: string; english: string | null }[], source: Meanings): MeaningReport {
  const withMeaning = items.filter(({ english }) => english !== null);
  const keysWhere = (needsWork: (item: { key: string; english: string | null }) => boolean) => withMeaning.filter(needsWork).map(({ key }) => key);
  return {
    missing: keysWhere(({ key }) => !entryOf(source, key)),
    stale: keysWhere(({ key, english }) => (entryOf(source, key)?.en ?? english) !== english),
  };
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
