import { nfc } from './hebrew';
import type { Gender, WordView } from './types';

/** The ending of a noun's plural: ־ִים, ־וֹת, or another (the dual ־ַיִם, an irregular plural). null without a plural. */
type PluralEnding = 'im' | 'ot' | 'other';

const USUAL_ENDINGS = [{ letters: 'ים', name: 'im' }, { letters: 'ות', name: 'ot' }] as const;
/** The ending each gender usually takes, and the one that is the other gender's. */
const OWN = { masculine: 'im', feminine: 'ot' } as const;
const OTHERS = { masculine: 'ot', feminine: 'im' } as const;

const POINTS = /[\u0591-\u05BD\u05BF-\u05C7]/g;
/**
 * Patah, yod (written once or twice), hiriq, final mem: the dual, as in מִסְפָּרַיִם and Pealim's מִסְפָּרַייִם. A dagesh or a
 * shin dot may stand with any of them (שִׁנַּיִם); a plural in ־ִים after a yod (חַיִּים) has a yod after the hiriq instead.
 */
const POINTED_DUAL = /\u05B7[\u05BC\u05C1\u05C2]*\u05D9\u05D9?[\u05BC\u05C1\u05C2]*\u05B4[\u05BC\u05C1\u05C2]*\u05DD$/;

export function pluralEnding(plural: string | null): PluralEnding | null {
  const pointed = nfc(plural ?? '').trim();
  if (pointed === '') return null;
  const letters = pointed.replace(POINTS, '');
  // Points tell a dual from a plural in ־ִים after a yod (גּוֹיִים); without points a double yod is read as the dual.
  const dual = letters === pointed ? letters.endsWith('יים') : POINTED_DUAL.test(pointed);
  if (dual) return 'other';
  return USUAL_ENDINGS.find(({ letters: ending }) => letters.endsWith(ending))?.name ?? 'other';
}

/** A masculine noun with ־ִים or a feminine noun with ־וֹת: a reader can build this plural without being told. */
export const usualPlural = (gender: Gender | null, plural: string | null): boolean => gender !== null && pluralEnding(plural) === OWN[gender];

/** A masculine noun with ־וֹת or a feminine noun with ־ִים: its plural takes the other gender's usual ending. */
export const otherGenderEnding = (gender: Gender | null, plural: string | null): boolean => gender !== null && pluralEnding(plural) === OTHERS[gender];

/** Of these words' masculine nouns with a plural: how many there are, and how many take ־וֹת. */
export function masculinePlurals(words: readonly Pick<WordView, 'pos' | 'gender' | 'plural'>[]): { all: number; ot: number } {
  const nouns = words.filter((w) => w.pos === 'noun' && w.gender === 'masculine');
  const endings = nouns.map((w) => pluralEnding(w.plural)).filter((ending) => ending !== null);
  return { all: endings.length, ot: endings.filter((ending) => ending === 'ot').length };
}
