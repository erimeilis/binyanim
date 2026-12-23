import type { Lang } from '../../src/shared/lang';
import type { FormSlot, Tense } from '../../src/shared/types';
import { en } from './en';
import { ro } from './ro';
import type { PersonKey, Text } from './types';
import { uk } from './uk';

export type { PersonKey, Text } from './types';

export const TEXT: Readonly<Record<Lang, Text>> = { en, uk, ro };

/** A root note in a language, by Pealim's English sentence; a sentence not translated yet stays English. */
export const noteText = (lang: Lang, sentence: string): string => TEXT[lang].notes[sentence] ?? sentence;

/** A slot's person ("you (m. pl.)"); the infinitive has none and gives its own name. */
export function personLabel(text: Text, slot: FormSlot): string {
  const person = slot.split('.')[1];
  return person ? text.person[person as PersonKey] : text.tense.infinitive;
}

/** 'past.1s' → "past · I", 'infinitive' → "infinitive". */
export function slotLabel(text: Text, slot: FormSlot): string {
  const tense = text.tense[slot.split('.')[0] as Tense];
  return slot.includes('.') ? `${tense} · ${personLabel(text, slot)}` : tense;
}
