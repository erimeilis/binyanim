import type { VerbView } from '../shared/types';

/** The verb's meaning line: its translation, or for a passive verb "passive of <active lemma> (<active translation>)". */
export function verbMeaning(verb: VerbView): string {
  if (verb.voice === 'passive' && verb.activeLemma) {
    return `passive of ${verb.activeLemma}${verb.activeTranslation ? ` (${verb.activeTranslation})` : ''}`;
  }
  return verb.translation ?? '';
}
