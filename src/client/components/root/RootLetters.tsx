import { useText } from '@/src/client/lang';
import { RADICAL_TEXT } from '@/src/client/radicalColors';
import { isRadical } from '@/src/shared/types';

/** A root's letters, right to left, each in its position's colour and named in a title, joined by a maqaf. */
export default function RootLetters({ radicals, className = '' }: { radicals: readonly string[]; className?: string }) {
  const letter = useText().breakdown.part.root;
  return (
    <span dir="rtl" lang="he" className={className}>
      {radicals.map((r, i) => {
        const k = i + 1;
        return (
          <span key={i}>
            {i > 0 && <span className="text-muted">־</span>}
            <span className={isRadical(k) ? RADICAL_TEXT[k] : ''} data-radical={k} title={letter(k)}>
              {r}
            </span>
          </span>
        );
      })}
    </span>
  );
}
