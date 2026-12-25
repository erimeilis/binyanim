import { personOf, tenseOf } from '@/content/endings';
import type { Lang } from '@/src/shared/lang';
import type { FormSlot } from '@/src/shared/types';
import { EN } from './en';
import { RO } from './ro';
import type { Text } from './types';
import { UK } from './uk';

export type { Text } from './types';

export const TEXT: Readonly<Record<Lang, Text>> = { en: EN, uk: UK, ro: RO };

/** A root note in a language, by Pealim's English sentence; a sentence not translated yet stays English. */
export const noteText = (lang: Lang, sentence: string): string => TEXT[lang].notes[sentence] ?? sentence;

/** A slot's person ("you (m. pl.)"); the infinitive has none and gives its own name. */
export function personLabel(text: Text, slot: FormSlot): string {
  const person = personOf(slot);
  return person ? text.person[person] : text.tense.infinitive;
}

/** 'past.1s' → "past · I", 'infinitive' → "infinitive". */
export function slotLabel(text: Text, slot: FormSlot): string {
  const tense = text.tense[tenseOf(slot)];
  return personOf(slot) ? `${tense} · ${personLabel(text, slot)}` : tense;
}
