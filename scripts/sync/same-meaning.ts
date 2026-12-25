import { commentsByVerb, type SameMeaning } from '@/content/same-meaning';
import { LANGS, type Lang } from '@/src/shared/lang';
import { shareSense } from '@/src/shared/senses';
import type { VerbRow } from './build-rows';

const pairsOf = <T>(items: readonly T[]): [T, T][] => items.flatMap((a, i) => items.slice(i + 1).map((b): [T, T] => [a, b]));

const meaningIn = (verb: VerbRow, lang: Lang): string | null => (lang === 'en' ? verb.translation : verb.meanings[lang]);

/** The sync report's lines on verbs of one root that share a meaning with no comment in content/same-meaning on why. */
export function sameMeaningLines(verbs: readonly VerbRow[], comments?: readonly SameMeaning[]): string[] {
  const commentOf = commentsByVerb(comments);
  const pairs = [...Map.groupBy(verbs, (v) => v.rootKey).values()].flatMap(pairsOf);
  const lines = pairs.flatMap(([a, b]) => {
    const comment = commentOf.get(a.ref);
    const onBoth = comment?.verbs.includes(b.ref) ? comment : undefined;
    const missing = LANGS.filter((lang) => !onBoth?.[lang] && shareSense(meaningIn(a, lang), meaningIn(b, lang), lang));
    return missing.length === 0 ? [] : [
      `no comment on the same meaning (${missing.join(', ')}) in ${a.rootKey}: ${a.ref} and ${b.ref}: add it to content/same-meaning.ts`,
    ];
  });
  return [...lines, `verb pairs with the same meaning and no comment: ${lines.length}`];
}
