import type { ChangeKind, HitpaelRule } from '@/src/shared/types';

/**
 * Binyan rules that explain a root-letter change with no root note behind it
 * (a breakdown change with `noteIndex: null`). Only Hitpa'el has such rules.
 */
export const HITPAEL_RULE: Readonly<Record<HitpaelRule, string>> = {
  metathesis:
    "In Hitpa'el, a first root letter ס, ש, צ or ז swaps places with the ת of the pattern (after צ the ת becomes ט, after ז it becomes ד).",
  assimilated: "In Hitpa'el, the ת of the pattern merges into a first root letter ד, ט or ת.",
};

/** The sentence naming a change licensed by a root note; `k` is the radical's position (1–4). */
export const CHANGE_SENTENCE: Readonly<Record<ChangeKind, (k: number) => string>> = {
  dropped: (k) => `Root letter ${k} is missing from this form.`,
  'vowel-letter': (k) => `Root letter ${k} is written here as a vowel letter.`,
  assimilated: (k) => `Root letter ${k} has merged into the next letter.`,
  metathesis: (k) => `Root letter ${k} has swapped places with the ת of the pattern.`,
  doubled: (k) => `Root letter ${k} is written twice in this form.`,
};
