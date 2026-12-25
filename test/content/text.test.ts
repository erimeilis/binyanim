import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SLOTS } from '@/content/endings';
import { FAMILIES, SHAPES } from '@/content/shapes';
import { noteText, personLabel, slotLabel, TEXT } from '@/content/text';
import { flatten } from '@/test/helpers/flatten';

const keys = (lang: 'en' | 'uk' | 'ro') => flatten({ ...TEXT[lang], notes: {} }).map(([k]) => k).sort();

/** The 16 root notes of the live data, 2026-12-23. */
const NOTES = [
  'The final radical of this word can assimilate with the suffix in inflected forms.',
  'The final radical of this word disappears or turns into a vowel in inflected forms.',
  'The final radical of this word is guttural. It cannot bear a dagesh, and the adjacent vowels may be affected.',
  'The final radical of this word is guttural; this affects the adjacent vowels.',
  'The first radical of this word can assimilate with the second radical in inflected forms.',
  'The first radical of this word is guttural. It cannot bear a dagesh, and the adjacent vowels may be affected.',
  'The first radical of this word is guttural; this affects the adjacent vowels.',
  'The initial radical of this word disappears or turns into a vowel in inflected forms.',
  'The middle and final radicals of this word are identical. This word is conjugated according to the geminate root model.',
  'The middle and final radicals of this word are identical. This word is conjugated according to the polel model.',
  'The middle radical of this word disappears or turns into a vowel in inflected forms.',
  'The middle radical of this word is guttural. It cannot bear a dagesh, and the adjacent vowels may be affected.',
  'The middle radical of this word is guttural; this affects the adjacent vowels.',
  'The middle radical of this word is weak. This word is conjugated according to the polel model.',
  'This verb is stative. It is conjugated with a patach in the future tense and imperative.',
  'This word has a 4-letter root. The second and third letters of the root occupy the place reserved for the middle radical in the inflection model.',
];

describe('dictionaries', () => {
  it('have the same texts in every language, none empty', () => {
    expect(keys('uk')).toEqual(keys('en'));
    expect(keys('ro')).toEqual(keys('en'));
    for (const lang of ['en', 'uk', 'ro'] as const) for (const [k, v] of flatten(TEXT[lang])) expect(v.trim(), `${lang} ${k}`).not.toBe('');
  });
  it('translate all 16 root notes and leave an unknown one in English', () => {
    for (const lang of ['uk', 'ro'] as const) {
      expect(Object.keys(TEXT[lang].notes).sort()).toEqual([...NOTES].sort());
      expect(noteText(lang, 'A new note.')).toBe('A new note.');
    }
    expect(noteText('en', NOTES[0])).toBe(NOTES[0]);
  });
  it('use Ukrainian letters and the ʼ apostrophe, and Romanian comma-below letters', () => {
    for (const [k, v] of flatten(TEXT.uk)) expect(v, k).not.toMatch(/[ыэъё'’]/i);
    for (const [k, v] of flatten(TEXT.ro)) expect(v, k).not.toMatch(/[şţ\u0400-\u04FF]/i);
  });
  it('agree nouns and adjectives with their count', () => {
    const [en, uk, ro] = [TEXT.en, TEXT.uk, TEXT.ro].map(({ count }) => (n: number) => `${count.number(n)} ${count.rootsWord(n)}`);
    expect([1, 2, 5, 11, 21].map(uk)).toEqual(['1 корінь', '2 корені', '5 коренів', '11 коренів', '21 корінь']);
    expect([1, 2, 19, 20].map(ro)).toEqual(['1 rădăcină', '2 rădăcini', '19 rădăcini', '20 de rădăcini']);
    expect([1, 2, 1819].map(en)).toEqual(['1 root', '2 roots', '1,819 roots']);
    expect([1, 3, 7].map(TEXT.uk.roots.productive)).toEqual(['продуктивний', 'продуктивні', 'продуктивних']);
  });
  it('label every slot', () => {
    for (const lang of ['en', 'uk', 'ro'] as const) for (const s of SLOTS) expect(personLabel(TEXT[lang], s), `${lang} ${s}`).toBeTruthy();
    expect(slotLabel(TEXT.uk, 'past.2ms')).toBe('минулий час · ти (ч.)');
    expect(slotLabel(TEXT.ro, 'future.3fp')).toBe('viitor · ele');
    expect(slotLabel(TEXT.uk, 'infinitive')).toBe('інфінітив');
  });
  it('give a meaning line to the 26 shapes with a family, and to qtaltal and qtili', () => {
    const expected = [...SHAPES.filter((s) => s.family).map((s) => s.id), 'qtaltal', 'qtili'].sort();
    for (const lang of ['en', 'uk', 'ro'] as const) expect(Object.keys(TEXT[lang].mishkalim.meaning).sort(), lang).toEqual(expected);
    expect(TEXT.en.mishkalim.meaning.qittul).toBe("the action noun of Pi'el");
  });
  it('name the six families, count words and state the count of masculine nouns in ־וֹת', () => {
    for (const lang of ['en', 'uk', 'ro'] as const) expect(Object.keys(TEXT[lang].mishkalim.family).sort(), lang).toEqual(FAMILIES.map((f) => f.id).sort());
    expect(TEXT.en.mishkalim.masculineOt(3, 12)).toBe('3 of 12 masculine nouns here take the plural ending ־וֹת.');
    for (const lang of ['uk', 'ro'] as const) expect(TEXT[lang].mishkalim.masculineOt(3, 12)).toMatch(/3\D+12\D*$/);
    expect([1, 2, 1234].map(TEXT.en.mishkalim.words)).toEqual(['1 word', '2 words', '1,234 words']);
    expect([1, 2, 5, 21].map(TEXT.uk.mishkalim.words)).toEqual(['1 слово', '2 слова', '5 слів', '21 слово']);
    expect([1, 2, 20].map(TEXT.ro.mishkalim.words)).toEqual(['1 cuvânt', '2 cuvinte', '20 de cuvinte']);
  });
  it('keep the meanings files out of what the Worker bundles', () => {
    expect(readFileSync('scripts/sync/emit-sql.ts', 'utf8')).not.toMatch(/content\/meanings/);
  });
});
