import type { Lang } from './lang';

/**
 * A meaning as the words a search looks in: lower case, one space around each word (` to write `). What people type in
 * more than one way is spelled one way: Ukrainian apostrophes are dropped (п'ять, п’ять, пʼять → пять) and Romanian
 * diacritics too (învăța, învăţa → invata). The Worker spells the query with the same function.
 */
export function searchWords(text: string, lang: Lang): string {
  let t = text.toLowerCase();
  if (lang === 'uk') t = t.normalize('NFC').replace(/(?<=\p{L})['’ʼ`´](?=\p{L})/gu, '');
  if (lang === 'ro') t = t.normalize('NFD').replace(/\p{M}+/gu, '');
  return ` ${t.replace(/[^\p{L}]+/gu, ' ').trim()} `;
}
