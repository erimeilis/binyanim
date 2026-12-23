import { useText } from '../lang';
import { isRadical, RADICAL_TEXT } from '../radicalColors';

/** A root's letters, right to left, each in its position's colour and named in a title, joined by a maqaf. */
export default function RootLetters({ radicals, className = '' }: { radicals: readonly string[]; className?: string }) {
  const letter = useText().breakdown.part.root;
  return (
    <span dir="rtl" lang="he" className={className}>
      {radicals.map((r, i) => {
        const k = i + 1;
        return (
          <span key={i}>
            {i > 0 && <span className="text-stone-500 dark:text-stone-400">־</span>}
            <span className={isRadical(k) ? RADICAL_TEXT[k] : ''} data-radical={k} title={letter(k)}>
              {r}
            </span>
          </span>
        );
      })}
    </span>
  );
}
