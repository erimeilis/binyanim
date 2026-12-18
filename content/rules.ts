import type { ChangeKind } from '../src/shared/types';

/**
 * Binyan rules that explain a root-letter change with no root note behind it
 * (a breakdown change with `noteIndex: null`). Only Hitpa'el has such rules.
 */
export const HITPAEL_RULE: Readonly<Record<'metathesis' | 'assimilated', string>> = Object.freeze({
  metathesis:
    "In Hitpa'el, a first root letter ס, ש, צ or ז swaps places with the ת of the pattern (after צ the ת becomes ט, after ז it becomes ד).",
  assimilated: "In Hitpa'el, the ת of the pattern merges into a first root letter ד, ט or ת.",
});

/** The sentence naming a change licensed by a root note; `k` is the radical's position (1–4). */
export function changeSentence(change: ChangeKind, k: number): string {
  switch (change) {
    case 'dropped':
      return `Root letter ${k} is missing from this form.`;
    case 'vowel-letter':
      return `Root letter ${k} is written here as a vowel letter.`;
    case 'assimilated':
      return `Root letter ${k} has merged into the next letter.`;
    case 'metathesis':
      return `Root letter ${k} has swapped places with the ת of the pattern.`;
    case 'doubled':
      return `Root letter ${k} is written twice in this form.`;
  }
}
