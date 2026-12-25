import { describe, expect, it } from 'vitest';
import { otherGenderEnding, pluralEnding, usualPlural } from '../../src/shared/plural';

describe('plural endings', () => {
  it('names the ending', () => {
    expect(pluralEnding('דִּבּוּרִים')).toBe('im');
    expect(pluralEnding('חַלּוֹנוֹת')).toBe('ot');
    expect(pluralEnding('מִסְפָּרַיִם')).toBe('other'); // dual
    expect(pluralEnding('מספריים')).toBe('other'); // dual, unpointed full spelling
    expect(pluralEnding('מִסְפָּרַייִם')).toBe('other'); // dual, pointed full spelling (Pealim's)
    expect(pluralEnding(null)).toBeNull();
    expect(pluralEnding('')).toBeNull();
    expect(pluralEnding('  ')).toBeNull();
  });
  it('reads a spelling that is not NFC, and one with a trailing maqaf-less space', () => {
    expect(pluralEnding('חַלּוֹנוֹת'.normalize('NFD'))).toBe('ot');
    expect(pluralEnding(' דִּבּוּרִים ')).toBe('im');
  });
  it('reads a dual whose last root letter is doubled (a dagesh after the patah), in any normal form', () => {
    for (const dual of ['שִׁנַּיִם', 'כַּפַּיִם', 'אַפַּיִם', 'שִׁנַּייִם']) {
      expect(pluralEnding(dual), dual).toBe('other');
      expect(pluralEnding(dual.normalize('NFD')), dual).toBe('other');
      expect(otherGenderEnding('feminine', dual), dual).toBe(false);
    }
    // A plural in ־ִים after a doubled letter or a yod is still a plural.
    for (const plural of ['גַּנִּים', 'גּוֹיִים', 'חַיִּים', 'צִיּוּנִים']) expect(pluralEnding(plural), plural).toBe('im');
  });
  it('calls any other ending other', () => {
    expect(pluralEnding('אֲנָשִׁי')).toBe('other');
  });
  it('knows the usual plural of each gender', () => {
    expect(usualPlural('masculine', 'דִּבּוּרִים')).toBe(true);
    expect(usualPlural('feminine', 'סְבִיבוֹת')).toBe(true);
    expect(usualPlural('masculine', 'חַלּוֹנוֹת')).toBe(false);
    expect(usualPlural('feminine', 'שָׁנִים')).toBe(false);
    expect(usualPlural('masculine', 'מִסְפָּרַיִם')).toBe(false);
    expect(usualPlural(null, 'דִּבּוּרִים')).toBe(false);
    expect(usualPlural('masculine', null)).toBe(false);
  });
  it("marks the other gender's ending only for a known gender", () => {
    expect(otherGenderEnding('masculine', 'חַלּוֹנוֹת')).toBe(true);
    expect(otherGenderEnding('feminine', 'שָׁנִים')).toBe(true);
    expect(otherGenderEnding('masculine', 'דִּבּוּרִים')).toBe(false);
    expect(otherGenderEnding('feminine', 'סְבִיבוֹת')).toBe(false);
    expect(otherGenderEnding(null, 'חַלּוֹנוֹת')).toBe(false);
    expect(otherGenderEnding('masculine', null)).toBe(false);
    expect(otherGenderEnding('masculine', 'מִסְפָּרַיִם')).toBe(false);
  });
});
