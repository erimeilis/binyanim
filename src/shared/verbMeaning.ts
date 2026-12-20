import type { VerbView } from './types';

/**
 * The verb's meaning line: its translation. A passive verb that has none yet (content/passive-translations lacks it)
 * falls back to "passive of <active lemma> (<active translation>)"; any other verb without one gets ''.
 */
export function verbMeaning(verb: VerbView): string {
  if (verb.translation) return verb.translation;
  if (verb.voice === 'passive' && verb.activeLemma) {
    return `passive of ${verb.activeLemma}${verb.activeTranslation ? ` (${verb.activeTranslation})` : ''}`;
  }
  return '';
}
