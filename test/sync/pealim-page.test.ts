import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { binyanFromLabel, parsePealimPage } from '../../scripts/sync/pealim-page';

const p = (s: string) => parsePealimPage(readFileSync(`test/fixtures/${s}.html`, 'utf8'));

describe('parsePealimPage', () => {
  it('reads the binyan label', () => {
    expect(p('2-ledaber').binyan).toBe('piel');
    expect(p('1-lichtov').binyan).toBe('paal');
    expect(p('918-lehikanes').binyan).toBe('nifal');
    expect(p('2260-lehishtamesh').binyan).toBe('hitpael');
    expect(p('399-lehadbir').binyan).toBe('hifil');
    expect(p('9-lashevet').binyan).toBe('paal');
    expect(p('1876-lakum').binyan).toBe('paal');
    expect(p('2401-letargem').binyan).toBe('piel');
  });

  it('reads root notes', () => {
    expect(p('2-ledaber').rootNotes).toEqual([]);
    expect(p('26-laalot').rootNotes).toEqual([
      { text: 'The final radical of this word disappears or turns into a vowel in inflected forms.', radical: 3 },
      { text: 'The first radical of this word is guttural; this affects the adjacent vowels.', radical: 1 },
    ]);
  });

  it('maps radical positions for the other fixtures', () => {
    expect(p('9-lashevet').rootNotes).toEqual([
      { text: 'The initial radical of this word disappears or turns into a vowel in inflected forms.', radical: 1 },
    ]);
    expect(p('1876-lakum').rootNotes).toEqual([
      { text: 'The middle radical of this word disappears or turns into a vowel in inflected forms.', radical: 2 },
    ]);
    expect(p('2401-letargem').rootNotes).toEqual([
      {
        text: 'The middle radical of this word is guttural. It cannot bear a dagesh, and the adjacent vowels may be affected.',
        radical: null,
      },
      {
        text: 'This word has a 4-letter root. The second and third letters of the root occupy the place reserved for the middle radical in the inflection model.',
        radical: null,
      },
    ]);
  });

  it("takes the radical from the note's subject phrase, not its object (44-lehakir, 1286-lehinaten)", () => {
    // Pealim's own sentence on נ־כ־ר and נ־ת־ן: the first radical is the subject, the second only the object.
    const html = (...notes: string[]) =>
      `<p>Verb – <b>HIF'IL</b></p><p>Root: נ - כ - ר</p>${notes.map((t) => `<p>${t}</p>`).join('')}`;
    const assimilates = 'The first radical of this word can assimilate with the second radical in inflected forms.';
    const withSuffix = 'The final radical of this word can assimilate with the suffix in inflected forms.';
    expect(parsePealimPage(html(assimilates, withSuffix)).rootNotes).toEqual([
      { text: assimilates, radical: 1 },
      { text: withSuffix, radical: 3 },
    ]);
    // Two subject phrases naming different radicals still give null; no subject phrase falls back to every position word.
    const twoSubjects = 'The first radical of this word is guttural. The final radical of this word disappears.';
    const noSubject = 'The second and third letters of the root occupy the place of the middle radical.';
    expect(parsePealimPage(html(twoSubjects, noSubject)).rootNotes.map((x) => x.radical)).toEqual([null, null]);
  });

  it('reads everyday spellings', () => {
    expect(p('2-ledaber').everyday['PERF-1s']).toBe('דיברתי');
    expect(p('2-ledaber').everyday['passive-PERF-3ms']).toBe('דובר');
    expect(p('26-laalot').everyday['IMP-2ms']).toBeUndefined();
  });
});

describe('binyanFromLabel', () => {
  it('maps labels case-insensitively', () => {
    expect(binyanFromLabel("HITPA'EL")).toBe('hitpael');
    expect(binyanFromLabel("Pi'el")).toBe('piel');
    expect(binyanFromLabel('PI’EL')).toBe('piel');
    expect(binyanFromLabel('NOUN')).toBeNull();
  });
});
