import { TEXT } from '../../content/text';
import type { Lang } from './lang';
import type { VerbView } from './types';

/**
 * The verb's meaning line: its translation. A passive verb that has none yet (content/passive-translations lacks it)
 * falls back to "passive of <active lemma> (<active translation>)"; any other verb without one gets ''.
 */
export function verbMeaning(verb: VerbView, lang: Lang = 'en'): string {
  if (verb.translation) return verb.translation;
  if (verb.voice === 'passive' && verb.activeLemma) {
    return TEXT[lang].meaning.passiveOf(verb.activeLemma, verb.activeTranslation);
  }
  return '';
}
