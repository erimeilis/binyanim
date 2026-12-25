import { TEXT, type Text } from '@/content/text';
import type { BreakdownPart, FormView } from '@/src/shared/types';
import { useText } from '@/src/client/lang';
import { RADICAL_TEXT } from '@/src/client/radicalColors';

/**
 * Class for one part: root letters in their colour, a vowel letter standing for a root letter dashed-underlined in
 * it; prefixes, endings and pattern letters in the plain text colour.
 */
export function partClass({ kind, radical }: BreakdownPart): string | undefined {
  if (!radical) return undefined;
  const color = RADICAL_TEXT[radical];
  return kind === 'pattern' ? `${color} underline decoration-current decoration-dashed decoration-1 underline-offset-6` : color;
}

/** Hover title naming what a part is (colour is never the only cue). */
export const partLabel = ({ kind, radical }: BreakdownPart, text: Text = TEXT.en): string =>
  text.breakdown.part[kind === 'pattern' && radical ? 'vowelLetter' : kind](radical);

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
