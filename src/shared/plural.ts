/** The ending of a noun's plural: ־ִים, ־וֹת, or another (the dual ־ַיִם, an irregular plural). null without a plural. */
export type PluralEnding = 'im' | 'ot' | 'other';

const POINTS = /[\u0591-\u05BD\u05BF-\u05C7]/g;
/**
 * Patah, yod (written once or twice), hiriq, final mem: the dual, as in מִסְפָּרַיִם and Pealim's מִסְפָּרַייִם. A dagesh or a
 * shin dot may stand with any of them (שִׁנַּיִם); a plural in ־ִים after a yod (חַיִּים) has a yod after the hiriq instead.
 */
const POINTED_DUAL = /\u05B7[\u05BC\u05C1\u05C2]*\u05D9\u05D9?[\u05BC\u05C1\u05C2]*\u05B4[\u05BC\u05C1\u05C2]*\u05DD$/;

export function pluralEnding(plural: string | null): PluralEnding | null {
  const pointed = (plural ?? '').normalize('NFC').trim();
  if (pointed === '') return null;
  const letters = pointed.replace(POINTS, '');
  // Points tell a dual from a plural in ־ִים after a yod (גּוֹיִים); without points a double yod is read as the dual.
  const dual = letters === pointed ? letters.endsWith('יים') : POINTED_DUAL.test(pointed);
  if (dual) return 'other';
  if (letters.endsWith('ות')) return 'ot';
  if (letters.endsWith('ים')) return 'im';
  return 'other';
}

/** A masculine noun with ־ִים or a feminine noun with ־וֹת: a reader can build this plural without being told. */
export function usualPlural(gender: 'masculine' | 'feminine' | null, plural: string | null): boolean {
  const ending = pluralEnding(plural);
  return (gender === 'masculine' && ending === 'im') || (gender === 'feminine' && ending === 'ot');
}

/** A masculine noun with ־וֹת or a feminine noun with ־ִים: its plural takes the other gender's usual ending. */
export function otherGenderEnding(gender: 'masculine' | 'feminine' | null, plural: string | null): boolean {
  const ending = pluralEnding(plural);
  return (gender === 'masculine' && ending === 'ot') || (gender === 'feminine' && ending === 'im');
}
