import { compareSlots } from '@/content/endings';
import { columnIn } from '@/src/shared/columns';
import { activeVersionSql } from '@/src/shared/dataVersion';
import { plain, skeleton, withFinalLetters } from '@/src/shared/hebrew';
import { OTHER_LANGS, type Lang } from '@/src/shared/lang';
import { searchWords } from '@/src/shared/searchWords';
import type { FormSlot, SearchHit, VerbHit, WordHit } from '@/src/shared/types';
import { JOIN_VERB_ROOT, JOIN_WORD_ROOT, meaningColumns, unmarked, wordColumns, type Marked } from './sql';

/** So many verbs, and as many other words. */
const MAX_HITS = 50;

type VerbHitRow = Omit<VerbHit, 'english' | 'matched' | 'lang'> & Marked;
type FormHitRow = VerbHitRow & { slot: FormSlot };
type WordHitRow = Omit<WordHit, 'english' | 'matched' | 'lang'> & Marked;

const verbColumns = (lang: Lang): string => `v.id AS verbId, v.slug, v.lemma, ${meaningColumns(lang, 'v.')}, v.binyan, r.key, r.root`;

/** The verbs, or the other words, for which a condition holds. */
const verbSearchSql = (lang: Lang, where: string, limit = MAX_HITS): string =>
  `SELECT ${verbColumns(lang)} FROM verbs v ${JOIN_VERB_ROOT}
   WHERE ${activeVersionSql('v.version')} AND ${where}
   ORDER BY v.id LIMIT ${limit}`;
const wordSearchSql = (lang: Lang, where: string, order = 'w.lemma, w.slug'): string =>
  `SELECT ${wordColumns(lang, 'w.')}, r.key, r.root FROM words w ${JOIN_WORD_ROOT}
   WHERE ${activeVersionSql('w.version')} AND ${where}
   ORDER BY ${order} LIMIT ${MAX_HITS}`;

const FORM_VERSION = activeVersionSql('f.version');
/**
 * Form search; binds (spelling, standard spelling) twice. The version sits on `f` inside each OR arm, so SQLite can look
 * up both `idx_forms_everyday (version, everyday)` and `idx_forms_plain (version, plain)` without table statistics,
 * instead of walking every form of the active version.
 */
export const formSearchSql = (lang: Lang): string =>
  `SELECT ${verbColumns(lang)}, f.slot FROM forms f
   JOIN verbs v ON v.version = f.version AND v.id = f.verb_id ${JOIN_VERB_ROOT}
   WHERE (${FORM_VERSION} AND f.everyday IN (?, ?)) OR (${FORM_VERSION} AND f.plain IN (?, ?))`;

type MatchKind = SearchHit['matched']['kind'];
/** Rows as hits, with what they were found by. */
const verbHits = (rows: readonly VerbHitRow[], kind: MatchKind): VerbHit[] => rows.map((row) => ({ ...unmarked(row), matched: { kind } }));
const wordHits = (rows: readonly WordHitRow[], kind: MatchKind): WordHit[] => rows.map((row) => ({ ...unmarked(row), matched: { kind } }));
/** A verb matches by the first of its forms. */
const formHits = (rows: readonly FormHitRow[]): VerbHit[] =>
  rows
    .toSorted((a, b) => a.verbId - b.verbId || compareSlots(a.slot, b.slot))
    .map(({ slot, ...row }) => ({ ...unmarked(row), matched: { kind: 'form', slot } }));

/** Each verb or word once, by its first match, and no more than MAX_HITS. */
const firstMatches = <H extends SearchHit>(hits: readonly H[]): H[] =>
  [...Map.groupBy(hits, (hit) => ('verbId' in hit ? hit.verbId : hit.slug)).values()].flatMap((group) => group.slice(0, 1)).slice(0, MAX_HITS);

/** Verbs and other words by what is typed in Hebrew: a form, a root or a word. `typed` has no points. */
async function searchHebrew(db: D1Database, typed: string, lang: Lang): Promise<SearchHit[]> {
  // The typed spelling, and its standard final-letter spelling (`דיברתמ` finds `דיברתם`); both are exact matches.
  const standard = withFinalLetters(typed);
  const rootLetters = skeleton(typed).join('');
  // Every spelling that begins with the typed one; a range, so that it is looked up in the index on it.
  const beginsSo = [typed, `${typed}\u{10FFFF}`];
  // One batch reads one data version: a sync's swap between two lookups would give the same verb two ids.
  const answers = await db.batch([
    db.prepare(formSearchSql(lang)).bind(typed, standard, typed, standard),
    db.prepare(verbSearchSql(lang, 'r.plain = ?')).bind(rootLetters),
    // Up to MAX_HITS of these can be found by their form already; twice as many leave enough others.
    db.prepare(verbSearchSql(lang, 'v.lemma_plain >= ? AND v.lemma_plain < ?', 2 * MAX_HITS)).bind(...beginsSo),
    db.prepare(wordSearchSql(lang, 'w.lemma_plain IN (?, ?)')).bind(typed, standard),
    db.prepare(wordSearchSql(lang, 'r.plain = ?')).bind(rootLetters),
    db.prepare(wordSearchSql(lang, 'w.lemma_plain >= ? AND w.lemma_plain < ?', 'w.lemma_plain, w.slug')).bind(...beginsSo),
  ]);
  const [byForm, verbsOfRoot, verbsBeginning, words, wordsOfRoot, wordsBeginning] =
    answers.map(({ results }) => results) as [FormHitRow[], VerbHitRow[], VerbHitRow[], WordHitRow[], WordHitRow[], WordHitRow[]];

  const hits: SearchHit[] = [
    ...firstMatches([...formHits(byForm), ...verbHits(verbsOfRoot, 'root'), ...verbHits(verbsBeginning, 'lemma')]),
    // The word itself first, then the words of the root those letters name.
    ...firstMatches([...wordHits(words, 'lemma'), ...wordHits(wordsOfRoot, 'root')]),
  ];
  // Words that only begin so are for a search that found nothing else: beside an exact match they are noise, and would
  // keep it from opening its root.
  return hits.length > 0 ? hits : wordHits(wordsBeginning, 'lemma');
}

const MAX_WORDS = 8;
/** D1's limit on a LIKE pattern. */
const MAX_LIKE_BYTES = 50;
const escapeLike = (s: string): string => s.replace(/[\\%_]/g, '\\$&');

/** The LIKE patterns of a query's words in a language, each a whole word of a meaning. */
const wordPatterns = (q: string, lang: Lang): string[] =>
  searchWords(q, lang)
    .split(' ')
    .filter((word) => word !== '')
    .slice(0, MAX_WORDS)
    .map((word) => `% ${escapeLike(word)} %`)
    .filter((pattern) => new TextEncoder().encode(pattern).length <= MAX_LIKE_BYTES);

/** What a search by meaning found, and the first of its languages that had it. */
interface Found { hits: SearchHit[]; lang?: Lang }

/** Verbs and other words whose meaning in one of these languages holds every word asked for, the first language's first. */
async function searchMeaning(db: D1Database, q: string, lang: Lang, meaningLangs: readonly Lang[]): Promise<Found> {
  const lookups = meaningLangs.map((l) => ({ lang: l, column: columnIn('translation_words', l), patterns: wordPatterns(q, l) })).filter(({ patterns }) => patterns.length > 0);
  if (lookups.length === 0) return { hits: [] };
  // The verbs of every language, then the words; in one batch, for one data version.
  const statements = [{ table: 'v', sqlFor: verbSearchSql }, { table: 'w', sqlFor: wordSearchSql }].flatMap(({ table, sqlFor }) =>
    lookups.map(({ column, patterns }) => {
      const holdsAll = patterns.map(() => `${table}.${column} LIKE ? ESCAPE '\\'`).join(' AND ');
      return db.prepare(sqlFor(lang, holdsAll)).bind(...patterns);
    }));
  const answers = await db.batch(statements);
  const ofVerbs = answers.slice(0, lookups.length);
  const ofWords = answers.slice(lookups.length);
  const rowsOf = (part: typeof answers) => part.flatMap(({ results }) => results);
  return {
    hits: [
      ...firstMatches(verbHits(rowsOf(ofVerbs) as VerbHitRow[], 'translation')),
      ...firstMatches(wordHits(rowsOf(ofWords) as WordHitRow[], 'translation')),
    ],
    lang: lookups.find((_, n) => rowsOf([ofVerbs[n], ofWords[n]].filter((answer) => answer !== undefined)).length > 0)?.lang,
  };
}

const MAX_QUERY_CHARS = 100;

/** A word unknown in the visitor's language and in English, looked up in the others one after another. */
async function searchOtherLangs(db: D1Database, q: string, lang: Lang): Promise<Found> {
  for (const other of OTHER_LANGS.filter((l) => l !== lang)) {
    const found = await searchMeaning(db, q, lang, [other]);
    if (found.hits.length > 0) return found;
  }
  return { hits: [] };
}

/** At most MAX_HITS verbs, then at most MAX_HITS other words. Hits only another language has name it: the page moves to it. */
export async function search(db: D1Database, query: string, lang: Lang = 'en'): Promise<SearchHit[]> {
  const q = query.trim();
  if (q.length > MAX_QUERY_CHARS) return [];
  const hebrew = plain(q.replace(/[^\u0591-\u05C7\u05D0-\u05EA]/g, ''));
  if (hebrew !== '') return searchHebrew(db, hebrew, lang);
  // The visitor's language first, then English: it is what the page shows where a meaning is not translated yet.
  const own = await searchMeaning(db, q, lang, lang === 'en' ? ['en'] : [lang, 'en']);
  // Other languages only after both: Romanian "face" is no answer to English "face".
  const { hits, lang: foundIn } = own.hits.length > 0 ? own : await searchOtherLangs(db, q, lang);
  // English meanings that are not translated yet look the same on this page: they are no reason to leave it.
  const stays = foundIn === lang || (foundIn === 'en' && hits.every((hit) => hit.english));
  return stays ? hits : hits.map((hit) => ({ ...hit, lang: foundIn }));
}
