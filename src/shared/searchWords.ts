import { nfc } from './hebrew';
import type { Lang } from './lang';

const ONE_SPELLING: Record<Lang, (text: string) => string> = {
  en: (text) => text,
  uk: (text) => nfc(text).replace(/(?<=\p{L})['’ʼ`´](?=\p{L})/gu, ''),
  ro: (text) => text.normalize('NFD').replace(/\p{M}+/gu, ''),
};

/**
 * A meaning as the words a search looks in: lower case, one space around each word (` to write `). What people type in
 * more than one way is spelled one way: Ukrainian apostrophes are dropped (п'ять, п’ять, пʼять → пять) and Romanian
 * diacritics too (învăța, învăţa → invata). The Worker spells the query with the same function.
 */
export function searchWords(text: string, lang: Lang): string {
  return ` ${ONE_SPELLING[lang](text.toLowerCase()).replace(/[^\p{L}]+/gu, ' ').trim()} `;
}

/** The same for a meaning that may be missing. */
export const searchWordsOrNull = (text: string | null, lang: Lang): string | null => (text === null ? null : searchWords(text, lang));
