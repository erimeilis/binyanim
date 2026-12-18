import type { BreakdownPart, FormView } from '../../shared/types';
import { AFFIX_TEXT, isRadical, NEUTRAL_TEXT, RADICAL_DECORATION, RADICAL_TEXT } from '../radicalColors';

/**
 * Classes for one part: root letters in their colour, a vowel letter standing for a root letter
 * dashed-underlined in it, prefixes and endings dark on a tint chip (never underlined), pattern letters neutral.
 */
export function partClass(p: BreakdownPart): string {
  if (p.kind === 'root' && isRadical(p.radical)) return RADICAL_TEXT[p.radical];
  if (p.kind === 'pattern' && isRadical(p.radical)) {
    return `${RADICAL_TEXT[p.radical]} underline decoration-dashed decoration-2 underline-offset-4 ${RADICAL_DECORATION[p.radical]}`;
  }
  if (p.kind === 'prefix' || p.kind === 'suffix') return AFFIX_TEXT;
  return NEUTRAL_TEXT;
}

/** Hover title naming what a part is (colour is never the only cue). */
export function partLabel(p: BreakdownPart): string {
  if (p.kind === 'root' && p.radical) return `root letter ${p.radical}`;
  if (p.kind === 'pattern' && p.radical) return `stands for root letter ${p.radical}`;
  if (p.kind === 'pattern') return 'pattern';
  if (p.kind === 'prefix') return 'prefix';
  return 'ending';
}

/** A vowelled form, right to left; with a breakdown, each part is coloured by what it is. */
export default function FormText({ form, className = '' }: { form: FormView; className?: string }) {
  return (
    <span dir="rtl" lang="he" className={className}>
      {form.breakdown
        ? form.breakdown.parts.map((p, i) => (
            <span key={i} className={partClass(p)} data-radical={p.radical} title={partLabel(p)}>
              {p.text}
            </span>
          ))
        : form.form}
    </span>
  );
}
