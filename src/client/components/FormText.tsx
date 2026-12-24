import { TEXT, type Text } from '../../../content/text';
import type { BreakdownPart, FormView } from '../../shared/types';
import { useText } from '../lang';
import { isRadical, RADICAL_TEXT } from '../radicalColors';

/**
 * Class for one part: root letters in their colour, a vowel letter standing for a root letter dashed-underlined in
 * it; prefixes, endings and pattern letters in the plain text colour.
 */
export function partClass(p: BreakdownPart): string | undefined {
  if (p.kind === 'root' && isRadical(p.radical)) return RADICAL_TEXT[p.radical];
  if (p.kind === 'pattern' && isRadical(p.radical)) {
    return `${RADICAL_TEXT[p.radical]} underline decoration-current decoration-dashed decoration-1 underline-offset-6`;
  }
  return undefined;
}

/** Hover title naming what a part is (colour is never the only cue). */
export function partLabel(p: BreakdownPart, text: Text = TEXT.en): string {
  const part = text.breakdown.part;
  if (p.kind === 'root' && p.radical) return part.root(p.radical);
  if (p.kind === 'pattern' && p.radical) return part.vowelLetter(p.radical);
  return p.kind === 'pattern' ? part.pattern() : p.kind === 'prefix' ? part.prefix() : part.suffix();
}

/** A vowelled form, right to left; with a breakdown, each part is coloured by what it is. */
export default function FormText({ form, className = '' }: { form: FormView; className?: string }) {
  const text = useText();
  return (
    <span dir="rtl" lang="he" className={className}>
      {form.breakdown
        ? form.breakdown.parts.map((p, i) => (
            <span key={i} className={partClass(p)} data-radical={p.radical} title={partLabel(p, text)}>
              {p.text}
            </span>
          ))
        : form.form}
    </span>
  );
}
