import { UNUSED_PASSIVES } from '@/content/passive-translations';
import { ACTIVE_VERSION_SQL } from '@/src/shared/dataVersion';
import type { Voice } from '@/src/shared/types';
import { verbRef } from '@/src/shared/verbRef';
import { verbSearchWords } from './build-rows';
import { searchColumns } from './build-words';
import { batchStatements, cfExec, type D1Exec } from './d1-exec';
import { inLangColumns, sqlValue, updateSql } from './emit-sql';
import { inEachLang, meaningLines, meaningReport, translate, translateVerb, VERB_SOURCE, WORD_SOURCE } from './meanings';

interface VerbRow { id: number; slug: string; voice: Voice; translation: string | null; lemma: string }
interface WordRow { slug: string; lemma: string; translation: string | null }

/**
 * Put content/meanings into a database a sync has already filled, without Pealim or its database: it writes only the
 * Ukrainian and Romanian columns of the active version, and what a search looks in for its words. For seeing translations on a development database.
 * Every read and write names that version: verb ids are reassigned per version, so a sync finishing meanwhile must not
 * receive these.
 */
export async function fillMeanings(db: Pick<D1Exec, 'query'>, verbSource = VERB_SOURCE, wordSource = WORD_SOURCE): Promise<{ statements: string[]; report: string }> {
  const [data] = await db.query<{ version: number }>(`SELECT version FROM roots WHERE ${ACTIVE_VERSION_SQL} LIMIT 1`);
  if (!data) throw new Error('the local database has no data: run `npm run sync -- --target=local` first');
  const version = `version = ${data.version}`;
  const verbs = await db.query<VerbRow>(`SELECT id, slug, voice, translation, lemma FROM verbs WHERE ${version}`);
  const words = await db.query<WordRow>(`SELECT slug, lemma, translation FROM words WHERE ${version}`);
  const activeOf = new Map(verbs.filter((v) => v.voice === 'active').map((v) => [v.slug, v]));
  const isRare = (v: VerbRow) => v.voice === 'passive' && UNUSED_PASSIVES.has(v.slug);

  const verbSql = verbs.map((v) => {
    const active = activeOf.get(v.slug);
    const meanings = translateVerb({
      slug: v.slug, voice: v.voice, english: v.translation, rare: isRare(v),
      active: { lemma: active?.lemma ?? '', english: active?.translation ?? null },
    }, verbSource);
    return updateSql('verbs', {
      ...inLangColumns('translation', meanings),
      ...inLangColumns('translation_words', inEachLang((lang) => verbSearchWords(v.voice, meanings[lang], lang))),
    }, `${version} AND id = ${v.id}`);
  });
  const wordSql = words.map((w) => {
    const meanings = translate(w.slug, w.translation, wordSource);
    const { lemmaPlain, translationWords, meaningWords } = searchColumns(w.lemma, w.translation, meanings);
    return updateSql('words', {
      ...inLangColumns('translation', meanings),
      lemma_plain: lemmaPlain, translation_words: translationWords, ...inLangColumns('translation_words', meaningWords),
    }, `${version} AND slug = ${sqlValue(w.slug)}`);
  });

  const report = [
    ...meaningLines('verb', meaningReport(verbs.filter((v) => !isRare(v)).map((v) => ({ key: verbRef(v.slug, v.voice), english: v.translation })), verbSource)),
    ...meaningLines('word', meaningReport(words.map((w) => ({ key: w.slug, english: w.translation })), wordSource)),
  ].join('\n');
  return { statements: [...verbSql, ...wordSql], report };
}

async function main(): Promise<void> {
  if (process.argv.length > 2) throw new Error('usage: npm run meanings:local (no arguments; it writes only the local database)');
  const db = cfExec('binyanim', 'local');
  const { statements, report } = await fillMeanings(db);
  for (const batch of batchStatements(statements)) await db.batch(batch);
  console.log(report);
}

if (import.meta.main) {
  main().catch((err: Error) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
