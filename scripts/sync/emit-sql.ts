import type { BuildResult } from './build-rows';
import type { WordRow } from './build-words';
import type { PealimPage } from './pealim-page';
import type { WordPage } from './word-page';

/** Filter fragment selecting the active data version; shared with the Worker's queries. */
export const activeVersionSql = (column = 'version'): string =>
  `${column} = CAST((SELECT value FROM meta WHERE key = 'active_version') AS INTEGER)`;
export const ACTIVE_VERSION_SQL = activeVersionSql();

const DATA_TABLES = ['forms', 'verbs', 'roots', 'words'] as const;

export function sqlString(s: string | null): string {
  return s === null ? 'NULL' : `'${s.replace(/'/g, "''")}'`;
}

const json = (v: unknown): string => sqlString(JSON.stringify(v));

/** INSERT statements for one data version; each returned file holds whole statements, at most maxStatementsPerFile. */
export function emitDataSql(result: BuildResult, version: number, maxStatementsPerFile: number, words: readonly WordRow[] = []): string[] {
  if (!Number.isInteger(version)) throw new Error(`version must be an integer, got ${version}`);
  if (!Number.isInteger(maxStatementsPerFile) || maxStatementsPerFile < 1) throw new Error('maxStatementsPerFile must be a positive integer');

  const ids = new Map<string, number>();
  result.verbs.forEach((v, i) => ids.set(v.ref, i + 1));
  const idOf = (ref: string): number => {
    const id = ids.get(ref);
    if (id === undefined) throw new Error(`unknown verb ref ${ref}`);
    return id;
  };

  const statements: string[] = DATA_TABLES.map((t) => `DELETE FROM ${t} WHERE version = ${version};`);
  for (const r of result.roots) {
    statements.push(
      `INSERT INTO roots (version, key, root, plain, first_letter, radicals, notes, binyan_count) VALUES (${version}, ${sqlString(r.key)}, ${sqlString(r.root)}, ${sqlString(r.plain)}, ${sqlString(r.firstLetter)}, ${json(r.radicals)}, ${json(r.notes)}, ${r.binyanCount});`,
    );
  }
  for (const v of result.verbs) {
    const activeId = v.activeRef === null ? 'NULL' : String(idOf(v.activeRef));
    statements.push(
      `INSERT INTO verbs (version, id, root_key, binyan, voice, slug, active_verb_id, lemma, lemma_plain, translation, translation_words, source_url, translation_uk, translation_ro, translation_words_uk, translation_words_ro) VALUES (${version}, ${idOf(v.ref)}, ${sqlString(v.rootKey)}, ${sqlString(v.binyan)}, ${sqlString(v.voice)}, ${sqlString(v.slug)}, ${activeId}, ${sqlString(v.lemma)}, ${sqlString(v.lemmaPlain)}, ${sqlString(v.translation)}, ${sqlString(v.translationWords)}, ${sqlString(v.sourceUrl)}, ${sqlString(v.meanings.uk)}, ${sqlString(v.meanings.ro)}, ${sqlString(v.meaningWords.uk)}, ${sqlString(v.meaningWords.ro)});`,
    );
  }
  for (const f of result.forms) {
    statements.push(
      `INSERT INTO forms (version, verb_id, slot, form, plain, everyday, breakdown) VALUES (${version}, ${idOf(f.verbRef)}, ${sqlString(f.slot)}, ${sqlString(f.form)}, ${sqlString(f.plain)}, ${sqlString(f.everyday)}, ${f.breakdown === null ? 'NULL' : json(f.breakdown)});`,
    );
  }

  for (const w of words) {
    statements.push(
      `INSERT INTO words (version, slug, root_key, lemma, translation, pos, gender, pattern, pattern_key, source_url, page_missing, translation_uk, translation_ro, plural) VALUES (${version}, ${sqlString(w.slug)}, ${sqlString(w.rootKey)}, ${sqlString(w.lemma)}, ${sqlString(w.translation)}, ${sqlString(w.pos)}, ${sqlString(w.gender)}, ${sqlString(w.pattern)}, ${sqlString(w.patternKey)}, ${sqlString(w.sourceUrl)}, ${w.pageMissing ? 1 : 0}, ${sqlString(w.meanings.uk)}, ${sqlString(w.meanings.ro)}, ${sqlString(w.plural)});`,
    );
  }

  const files: string[] = [];
  for (let i = 0; i < statements.length; i += maxStatementsPerFile) {
    files.push(statements.slice(i, i + maxStatementsPerFile).join('\n') + '\n');
  }
  return files;
}

/**
 * One file: switch the active version, then drop every other version. The switch happens only when that version
 * has verbs, and each delete runs only while that version is the active one, so a swap to a version that was
 * never loaded changes nothing.
 */
export function emitSwapSql(version: number): string {
  if (!Number.isInteger(version)) throw new Error(`version must be an integer, got ${version}`);
  const isActive = `(SELECT value FROM meta WHERE key = 'active_version') = '${version}'`;
  return [
    `INSERT OR REPLACE INTO meta (key, value) SELECT 'active_version', '${version}' WHERE EXISTS (SELECT 1 FROM verbs WHERE version = ${version});`,
    ...DATA_TABLES.map((t) => `DELETE FROM ${t} WHERE version <> ${version} AND ${isActive};`),
  ].join('\n') + '\n';
}

export function emitPageCacheSql(slug: string, page: PealimPage, nowMs: number): string {
  return `INSERT OR REPLACE INTO pealim_pages (slug, binyan, root_notes, everyday, fetched_at) VALUES (${sqlString(slug)}, ${sqlString(page.binyan)}, ${json(page.rootNotes)}, ${json(page.everyday)}, ${nowMs});\n`;
}

/** A word page that answered 404 or 410, cached with that status (see readCachedWordPages for how long it counts). */
export function emitWordPageMissingSql(slug: string, status: 404 | 410, nowMs: number): string {
  return `INSERT OR REPLACE INTO pealim_word_pages (slug, pos, gender, pattern, pattern_key, fetched_at, missing_status, plural, plural_read) VALUES (${sqlString(slug)}, NULL, NULL, NULL, NULL, ${nowMs}, ${status}, NULL, 1);\n`;
}

export function emitWordPageCacheSql(slug: string, page: WordPage, nowMs: number): string {
  return `INSERT OR REPLACE INTO pealim_word_pages (slug, pos, gender, pattern, pattern_key, fetched_at, plural, plural_read) VALUES (${sqlString(slug)}, ${sqlString(page.pos)}, ${sqlString(page.gender)}, ${sqlString(page.pattern)}, ${sqlString(page.patternKey)}, ${nowMs}, ${sqlString(page.plural)}, 1);\n`;
}
