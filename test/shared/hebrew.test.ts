import { describe, expect, it } from 'vitest';
import {
  baseLetter,
  graphemes,
  isHebrew,
  plain,
  rootKey,
  rootPlain,
  rootRadicals,
  skeleton,
  stripMarks,
} from '../../src/shared/hebrew';

const nfc = (s: string) => s.normalize('NFC');

describe('hebrew helpers', () => {
  it('splits a pointed word into graphemes', () => {
    expect(graphemes('דִּבַּרְתִּי')).toEqual(['דִּ', 'בַּ', 'רְ', 'תִּ', 'י'].map(nfc));
  });

  it('treats Pealim mark order (dagesh before vowel) the same as NFC order', () => {
    const pealimOrder = 'דִּ';
    const nfcOrder = 'דִּ';
    expect(graphemes(pealimOrder)).toEqual(graphemes(nfcOrder));
    expect(graphemes(pealimOrder)).toHaveLength(1);
  });

  it('builds a skeleton without marks, bang or bidi marks', () => {
    expect(skeleton('עֲלֵה!‏')).toEqual(['ע', 'ל', 'ה']);
    expect(skeleton('כָּתַבְתֶּם')).toEqual(['כ', 'ת', 'ב', 'ת', 'מ']);
  });

  it('maps final letters to regular in baseLetter', () => {
    expect(baseLetter('ךְ')).toBe('כ');
    expect(baseLetter('ם')).toBe('מ');
    expect(baseLetter('ן')).toBe('נ');
    expect(baseLetter('ף')).toBe('פ');
    expect(baseLetter('ץ')).toBe('צ');
    expect(baseLetter('בַּ')).toBe('ב');
  });

  it('strips marks including maqaf', () => {
    expect(stripMarks('דִּבַּר־')).toBe('דבר');
  });

  it('plain drops marks, separators and keeps final letters', () => {
    expect(plain('ד־ב־ר')).toBe('דבר');
    expect(plain('דִּבַּרְתִּי')).toBe('דברתי');
    expect(plain('אָמַרְתֶּם!‏ ')).toBe('אמרתם');
  });

  it('splits roots, keeping shin and sin dots', () => {
    expect(rootRadicals('שׁ־מ־שׁ')).toEqual(['שׁ', 'מ', 'שׁ'].map(nfc));
  });

  it('rootKey distinguishes shin from sin, rootPlain does not', () => {
    expect(rootKey('שׁ־ב־ר')).not.toBe(rootKey('שׂ־ב־ר'));
    expect(rootPlain('שׁ־ב־ר')).toBe(rootPlain('שׂ־ב־ר'));
    expect(rootPlain('שׁ־ב־ר')).toBe('שבר');
    expect(rootKey('ד־ב־ר')).toBe('דבר');
  });

  it('keeps four-radical roots and maps final letters in rootPlain', () => {
    expect(rootKey('ת־ר־ג־ם')).toBe('תרגם');
    expect(rootPlain('ת־ר־ג־ם')).toBe('תרגמ');
  });

  it('detects Hebrew', () => {
    expect(isHebrew('speak')).toBe(false);
    expect(isHebrew('דבר')).toBe(true);
  });
});
