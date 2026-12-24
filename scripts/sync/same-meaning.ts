import { SAME_MEANING, type SameMeaning } from '../../content/same-meaning';
import { LANGS, type Lang } from '../../src/shared/lang';
import { shareSense } from '../../src/shared/senses';
import type { VerbRow } from './build-rows';

/** The sync report's lines on verbs of one root that share a meaning with no comment in content/same-meaning on why. */
export function sameMeaningLines(verbs: readonly VerbRow[], comments: readonly SameMeaning[] = SAME_MEANING): string[] {
  const commentOf = new Map(comments.flatMap((c) => c.verbs.map((verb) => [verb, c] as const)));
  const key = (v: VerbRow) => `${v.slug}:${v.voice}`;
  const meaning = (v: VerbRow, lang: Lang) => (lang === 'en' ? v.translation : v.meanings[lang]);
  const roots = new Map<string, VerbRow[]>();
  for (const v of verbs) roots.set(v.rootKey, [...(roots.get(v.rootKey) ?? []), v]);
  const lines: string[] = [];
  for (const [root, own] of roots) {
    for (const [i, a] of own.entries()) {
      for (const b of own.slice(i + 1)) {
        const comment = commentOf.get(key(a));
        const missing = LANGS.filter((l) => shareSense(meaning(a, l), meaning(b, l), l) && !(comment?.[l] && comment.verbs.includes(key(b))));
        if (missing.length > 0) lines.push(`no comment on the same meaning (${missing.join(', ')}) in ${root}: ${key(a)} and ${key(b)}: add it to content/same-meaning.ts`);
      }
    }
  }
  return [...lines, `verb pairs with the same meaning and no comment: ${lines.length}`];
}
