import { describe, expect, it } from 'vitest';
import { WORD_MEANINGS } from '../../content/meanings/words';
import { withoutEmoji } from '../../src/shared/withoutEmoji';

describe('withoutEmoji', () => {
  it('takes the pictures out, wherever they stand', () => {
    expect(withoutEmoji('🕎 Chanukah menorah, Chanukah lamp')).toBe('Chanukah menorah, Chanukah lamp');
    expect(withoutEmoji('🐔🍗 chicken, fowl, poultry (as food); large bird')).toBe('chicken, fowl, poultry (as food); large bird');
    expect(withoutEmoji('recreation, leisure, pleasure🏖️; spending (time, resource)')).toBe('recreation, leisure, pleasure; spending (time, resource)');
    expect(withoutEmoji('bear (animal🐻)')).toBe('bear (animal)');
    expect(withoutEmoji('🏹 bow; 🌈 rainbow; arc, arch')).toBe('bow; rainbow; arc, arch');
  });
  it('keeps a picture that is the only thing naming a sense', () => {
    expect(withoutEmoji('🦀 crab; cancer (disease); ♋ (astronomy, astrology)')).toBe('crab; cancer (disease); ♋ (astronomy, astrology)');
  });
  it('changes no meaning that has no picture', () => {
    for (const m of Object.values(WORD_MEANINGS)) {
      for (const text of [m.en, m.uk, m.ro]) if (!/\p{Extended_Pictographic}/u.test(text)) expect(withoutEmoji(text)).toBe(text);
    }
  });
});
