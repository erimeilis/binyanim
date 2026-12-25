import type { VerbView } from '@/src/shared/types';
import { listMeaning } from '@/src/shared/listMeaning';
import { verbMeaning } from '@/src/shared/verbMeaning';
import { useDataLang } from '@/src/client/lang';

/**
 * A verb's meaning line, `short` for the menorah's arms, marked with the language it is written in. In "passive of … (…)"
 * the active verb's meaning can be English inside a sentence that is not: then only it is marked.
 */
export default function VerbMeaning({ verb, short = false, className }: { verb: VerbView; short?: boolean; className?: string }) {
  const written = useDataLang();
  const full = verbMeaning(verb, written.of());
  const line = short ? listMeaning(full, written.of(verb)) : full;
  const gloss = !verb.translation && verb.activeEnglish ? verb.activeTranslation : null;
  const at = gloss ? line.lastIndexOf(gloss) : -1;
  return (
    <span lang={written.attr(verb)} className={className}>
      {gloss && at >= 0 ? (
        <>
          {line.slice(0, at)}
          <span lang="en">{gloss}</span>
          {line.slice(at + gloss.length)}
        </>
      ) : (
        line
      )}
    </span>
  );
}
