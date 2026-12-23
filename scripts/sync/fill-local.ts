import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { UNUSED_PASSIVES } from '../../content/passive-translations';
import { searchWords } from '../../src/shared/searchWords';
import { wranglerExec, type D1Exec } from './d1-exec';
import { ACTIVE_VERSION_SQL, sqlString } from './emit-sql';
import { emptyReport, meaningLines, translate, translateVerb, VERB_SOURCE, WORD_SOURCE } from './meanings';

interface VerbRow { id: number; slug: string; voice: 'active' | 'passive'; translation: string | null; lemma: string }
interface WordRow { slug: string; translation: string | null }

/**
 * Put content/meanings into a database a sync has already filled, without Pealim or its database: it writes only the
 * Ukrainian and Romanian columns of the active version. For seeing translations on a development database.
 * Every read and write names that version: verb ids are reassigned per version, so a sync finishing meanwhile must not
 * receive these.
 */
export async function fillMeanings(db: Pick<D1Exec, 'query'>, verbSource = VERB_SOURCE, wordSource = WORD_SOURCE): Promise<{ sql: string; report: string }> {
  const active = (await db.query<{ version: number }>('binyanim', `SELECT version FROM roots WHERE ${ACTIVE_VERSION_SQL} LIMIT 1`))[0];
  if (!active) throw new Error('the local database has no data: run `npm run sync -- --target=local` first');
  const version = `version = ${active.version}`;
  const verbs = await db.query<VerbRow>('binyanim', `SELECT id, slug, voice, translation, lemma FROM verbs WHERE ${version}`);
  const words = await db.query<WordRow>('binyanim', `SELECT slug, translation FROM words WHERE ${version}`);
  const actives = new Map(verbs.filter((v) => v.voice === 'active').map((v) => [v.slug, v]));
  const [verbReport, wordReport] = [emptyReport(), emptyReport()];
  const sql: string[] = [];
  for (const v of verbs) {
    const activeVerb = actives.get(v.slug);
    const rare = v.voice === 'passive' && UNUSED_PASSIVES.has(v.slug);
    const m = translateVerb(
      { slug: v.slug, voice: v.voice, english: v.translation, rare, activeLemma: activeVerb?.lemma ?? '', activeEnglish: activeVerb?.translation ?? null },
      verbSource, verbReport,
    );
    const find = (lang: 'uk' | 'ro') => sqlString(v.voice === 'active' && m[lang] !== null ? searchWords(m[lang], lang) : null);
    sql.push(`UPDATE verbs SET translation_uk = ${sqlString(m.uk)}, translation_ro = ${sqlString(m.ro)}, translation_words_uk = ${find('uk')}, translation_words_ro = ${find('ro')} WHERE ${version} AND id = ${v.id};`);
  }
  for (const w of words) {
    const m = translate(w.slug, w.translation, wordSource, wordReport);
    sql.push(`UPDATE words SET translation_uk = ${sqlString(m.uk)}, translation_ro = ${sqlString(m.ro)} WHERE ${version} AND slug = ${sqlString(w.slug)};`);
  }
  return { sql: sql.join('\n') + '\n', report: [...meaningLines('verb', verbReport), ...meaningLines('word', wordReport)].join('\n') };
}

async function main(): Promise<void> {
  if (process.argv.length > 2) throw new Error('usage: npm run meanings:local (no arguments; it writes only the local database)');
  const db = wranglerExec('local');
  const { sql, report } = await fillMeanings(db);
  const file = join(await mkdtemp(join(tmpdir(), 'binyanim-meanings-')), 'meanings.sql');
  await writeFile(file, sql);
  await db.execFile('binyanim', file);
  console.log(report);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => { console.error(err instanceof Error ? err.message : err); process.exit(1); });
}
