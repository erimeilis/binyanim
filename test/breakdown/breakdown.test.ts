import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { breakDown, noteLicence, noteModels } from '../../src/breakdown/breakdown';
import { rootRadicals } from '../../src/shared/hebrew';
import type { Binyan, FormSlot, RootNote } from '../../src/shared/types';
import { parsePealimPage } from '../../scripts/sync/pealim-page';

const n = (s: string): string => s.normalize('NFC');

interface Entry {
  slug: string;
  root: string;
  data: { voices: Record<string, { forms: Record<string, string | Record<string, string>> } | undefined> };
}
const entries: Entry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));

function formsOf(e: Entry, voice: 'active' | 'passive'): [FormSlot, string][] {
  const forms = e.data.voices[voice]?.forms ?? {};
  const out: [FormSlot, string][] = [];
  for (const [tense, value] of Object.entries(forms)) {
    if (typeof value === 'string') out.push([tense as FormSlot, value]);
    else for (const [person, form] of Object.entries(value)) out.push([`${tense}.${person}` as FormSlot, form]);
  }
  return out.filter(([, f]) => f !== '');
}

const notesOf = (slug: string): RootNote[] =>
  parsePealimPage(readFileSync(`test/fixtures/${slug}.html`, 'utf8')).rootNotes;

/** The nine fixture verbs and the binyan of each voice. */
const FIXTURES: [string, 'active' | 'passive', Binyan][] = [
  ['2-ledaber', 'active', 'piel'],
  ['2-ledaber', 'passive', 'pual'],
  ['399-lehadbir', 'active', 'hifil'],
  ['399-lehadbir', 'passive', 'hufal'],
  ['1-lichtov', 'active', 'paal'],
  ['918-lehikanes', 'active', 'nifal'],
  ['2260-lehishtamesh', 'active', 'hitpael'],
  ['26-laalot', 'active', 'paal'],
  ['9-lashevet', 'active', 'paal'],
  ['1876-lakum', 'active', 'paal'],
  ['2401-letargem', 'active', 'piel'],
  ['2401-letargem', 'passive', 'pual'],
];

/** Pealim's own note sentences (from the fixture pages); a note licenses by what it says, not only by its number. */
const DISAPPEARS = (radical: 1 | 2 | 3, which: string): RootNote => ({
  text: `The ${which} radical of this word disappears or turns into a vowel in inflected forms.`,
  radical,
});
const FINAL_WEAK = DISAPPEARS(3, 'final');
const MIDDLE_WEAK = DISAPPEARS(2, 'middle');
const INITIAL_WEAK = DISAPPEARS(1, 'initial');
const FIRST_GUTTURAL: RootNote = { text: 'The first radical of this word is guttural; this affects the adjacent vowels.', radical: 1 };

/** Parts as kind + radical only (text is pinned by the round-trip test). */
const shape = (parts: { kind: string; radical?: number }[]): string[] =>
  parts.map((p) => (p.radical ? `${p.kind}${p.radical}` : p.kind));

describe('breakDown', () => {
  it('splits a strong Pi\'el form into radicals and ending', () => {
    const bd = breakDown('דִּבַּרְתִּי', 'past.1s', 'piel', ['ד', 'ב', 'ר'], []);
    expect(bd!.parts).toEqual([
      { text: n('דִּ'), kind: 'root', radical: 1 },
      { text: n('בַּ'), kind: 'root', radical: 2 },
      { text: n('רְ'), kind: 'root', radical: 3 },
      { text: n('תִּי'), kind: 'suffix' },
    ]);
    expect(bd!.changes).toEqual([]);
  });

  it('labels the person prefix', () => {
    expect(breakDown('יִכָּנֵס', 'future.3ms', 'nifal', ['כ', 'נ', 'ס'], [])!.parts[0]).toEqual({ text: n('יִ'), kind: 'prefix' });
  });

  it("explains Hitpa'el metathesis by the binyan rule, with no note", () => {
    const hs = breakDown('הִשְׁתַּמֵּשׁ', 'past.3ms', 'hitpael', ['שׁ', 'מ', 'שׁ'], []);
    expect(hs!.changes).toEqual([{ radical: 1, change: 'metathesis', noteIndex: null }]);
    expect(hs!.parts.map((p) => p.kind)).toEqual(['pattern', 'root', 'pattern', 'root', 'root']);
  });

  it('licenses a weak radical only through a root note', () => {
    // The brief's notes, with Pealim's full sentences (26-laalot), since the licence is read from the text.
    const notes = [FINAL_WEAK, FIRST_GUTTURAL];
    const al = breakDown('עָלִיתִי', 'past.1s', 'paal', ['ע', 'ל', 'ה'], [...notes]);
    expect(al!.changes).toEqual([{ radical: 3, change: 'vowel-letter', noteIndex: 0 }]);
    expect(breakDown('עָלִיתִי', 'past.1s', 'paal', ['ע', 'ל', 'ה'], [])).toBeNull(); // no note → no guess
  });

  it('ignores a note that names no radical, even with licensing words', () => {
    const noRadical: RootNote = { text: FINAL_WEAK.text, radical: null };
    expect(breakDown('עָלִיתִי', 'past.1s', 'paal', ['ע', 'ל', 'ה'], [noRadical])).toBeNull();
  });

  it('licenses nothing by a note that says nothing about disappearing or assimilating', () => {
    const terse: RootNote = { text: 'The final radical…', radical: 3 };
    expect(breakDown('עָלִיתִי', 'past.1s', 'paal', ['ע', 'ל', 'ה'], [terse])).toBeNull();
  });

  it('does not let a guttural note drop radical 1 (synthetic: Pa\'al future אֹכַל, אוֹהַב)', () => {
    expect(breakDown('אֹכַל', 'future.1s', 'paal', ['א', 'כ', 'ל'], [FIRST_GUTTURAL])).toBeNull();
    expect(breakDown('אוֹהַב', 'future.1s', 'paal', ['א', 'ה', 'ב'], [FIRST_GUTTURAL])).toBeNull();
  });

  it('never takes a consonantal ו/י for a vowel letter (synthetic: Pi\'el קִיֵּם, Nif\'al יִוָּשֵׁב)', () => {
    expect(breakDown('קִיֵּם', 'past.3ms', 'piel', ['ק', 'ו', 'ם'], [MIDDLE_WEAK])).toBeNull();
    expect(breakDown('קִיַּמְתִּי', 'past.1s', 'piel', ['ק', 'ו', 'ם'], [MIDDLE_WEAK])).toBeNull();
    expect(breakDown('יִוָּשֵׁב', 'future.3ms', 'nifal', ['י', 'שׁ', 'ב'], [INITIAL_WEAK])).toBeNull();
    expect(breakDown('לְהִיוָּשֵׁב', 'infinitive', 'nifal', ['י', 'שׁ', 'ב'], [INITIAL_WEAK])).toBeNull();
  });

  it('accepts bare ו/י, holam-vav and shureq as vowel letters (synthetic)', () => {
    // Bare י (עָלִיתִי) is pinned above; holam-vav and shureq standing in for radical 1 of י־שׁ־ב:
    const holam = breakDown('הוֹשַׁבְתִּי', 'past.1s', 'hifil', ['י', 'שׁ', 'ב'], [INITIAL_WEAK]);
    expect(holam!.changes).toEqual([{ radical: 1, change: 'vowel-letter', noteIndex: 0 }]);
    expect(holam!.parts[1]).toEqual({ text: n('וֹ'), kind: 'pattern', radical: 1 });
    const shureq = breakDown('הוּשַׁב', 'past.3ms', 'hufal', ['י', 'שׁ', 'ב'], [INITIAL_WEAK]);
    expect(shureq!.parts[1]).toEqual({ text: n('וּ'), kind: 'pattern', radical: 1 });
    // A ו with its own vowel (וָ) is a consonant (dagesh + vowel, וָּ, is covered by יִוָּשֵׁב above).
    expect(breakDown('הוָשַׁב', 'past.3ms', 'hufal', ['י', 'שׁ', 'ב'], [INITIAL_WEAK])).toBeNull();
  });

  it('shows the vowel letter as its own pattern part carrying the radical it stands for', () => {
    const bd = breakDown('עָלִיתִי', 'past.1s', 'paal', ['ע', 'ל', 'ה'], [FINAL_WEAK]);
    expect(bd!.parts).toEqual([
      { text: n('עָ'), kind: 'root', radical: 1 },
      { text: n('לִ'), kind: 'root', radical: 2 },
      { text: n('י'), kind: 'pattern', radical: 3 },
      { text: n('תִי'), kind: 'suffix' },
    ]);
  });

  it('pins real fixture forms with their real notes (golden table)', () => {
    const rows: [string, 'active', Binyan, FormSlot, string, string[], { radical: number; change: string; noteIndex: number | null }[]][] = [
      ['1876-lakum', 'active', 'paal', 'present.ms', 'קָם', ['root1', 'root3'], [{ radical: 2, change: 'dropped', noteIndex: 0 }]],
      ['1876-lakum', 'active', 'paal', 'past.3ms', 'קָם', ['root1', 'root3'], [{ radical: 2, change: 'dropped', noteIndex: 0 }]],
      ['9-lashevet', 'active', 'paal', 'future.3ms', 'יֵשֵׁב', ['prefix', 'root2', 'root3'], [{ radical: 1, change: 'dropped', noteIndex: 0 }]],
      ['26-laalot', 'active', 'paal', 'present.mp', 'עוֹלִים', ['root1', 'pattern', 'root2', 'suffix'], [{ radical: 3, change: 'dropped', noteIndex: 0 }]],
      ['26-laalot', 'active', 'paal', 'future.2fp', 'תַּעֲלֶינָה', ['prefix', 'root1', 'root2', 'pattern3', 'suffix'], [{ radical: 3, change: 'vowel-letter', noteIndex: 0 }]],
      ['26-laalot', 'active', 'paal', 'future.3fp', 'תַּעֲלֶינָה', ['prefix', 'root1', 'root2', 'pattern3', 'suffix'], [{ radical: 3, change: 'vowel-letter', noteIndex: 0 }]],
      ['26-laalot', 'active', 'paal', 'past.3fs', 'עָלְתָה', ['root1', 'root2', 'pattern', 'suffix'], [{ radical: 3, change: 'dropped', noteIndex: 0 }]],
      ['26-laalot', 'active', 'paal', 'infinitive', 'לַעֲלוֹת', ['prefix', 'root1', 'root2', 'pattern'], [{ radical: 3, change: 'dropped', noteIndex: 0 }]],
      ['2260-lehishtamesh', 'active', 'hitpael', 'past.3ms', 'הִשְׁתַּמֵּשׁ', ['pattern', 'root1', 'pattern', 'root2', 'root3'], [{ radical: 1, change: 'metathesis', noteIndex: null }]],
      ['2401-letargem', 'active', 'piel', 'past.3ms', 'תִּרְגֵּם', ['root1', 'root2', 'root3', 'root4'], []],
    ];
    for (const [slug, voice, binyan, slot, expectForm, want, changes] of rows) {
      const e = entries.find((x) => x.slug === slug)!;
      const form = formsOf(e, voice).find(([s]) => s === slot)![1];
      expect(n(form), `${slug} ${slot}`).toBe(n(expectForm));
      const bd = breakDown(form, slot, binyan, rootRadicals(e.root), notesOf(slug));
      expect(shape(bd!.parts), `${slug} ${slot}`).toEqual(want);
      expect(bd!.changes, `${slug} ${slot}`).toEqual(changes);
    }
  });

  it('breaks down a four-radical root', () => {
    expect(
      breakDown('תִּרְגַּמְתִּי', 'past.1s', 'piel', ['ת', 'ר', 'ג', 'ם'], [])!.parts.filter((p) => p.kind === 'root'),
    ).toHaveLength(4);
  });

  it('returns null for an empty form or a form with no letters', () => {
    expect(breakDown('', 'imperative.2ms', 'pual', ['ד', 'ב', 'ר'], [])).toBeNull();
    expect(breakDown('!', 'past.3ms', 'piel', ['ד', 'ב', 'ר'], [])).toBeNull();
  });

  it('prefers the plain reading: לָקוּם keeps its ו as radical 2', () => {
    const bd = breakDown('לָקוּם', 'infinitive', 'paal', ['ק', 'ו', 'ם'], [MIDDLE_WEAK]);
    expect(bd!.changes).toEqual([]);
    expect(bd!.parts.find((p) => p.radical === 2)).toEqual({ text: n('וּ'), kind: 'root', radical: 2 });
  });

  it("tries every plain reading before any weak one (synthetic: Pa'al present לֹוֶה, ל־ו־ה with a middle-radical note)", () => {
    // Pa'al present.ms has ['1ו23', '123']. '1ו23' with radical 2 dropped reads ל ו ה, and so does plain '123'.
    // No fixture has a present.ms form like this, so the notes are synthetic.
    const bd = breakDown('לֹוֶה', 'present.ms', 'paal', ['ל', 'ו', 'ה'], [FINAL_WEAK, MIDDLE_WEAK]);
    expect(bd!.changes).toEqual([]);
    expect(bd!.parts).toEqual([
      { text: n('לֹ'), kind: 'root', radical: 1 },
      { text: n('וֶ'), kind: 'root', radical: 2 },
      { text: n('ה'), kind: 'root', radical: 3 },
    ]);
  });

  it("applies each Hitpa'el radical-1 rule, and only for its letters", () => {
    const tz = breakDown('הִצְטַדֵּק', 'past.3ms', 'hitpael', ['צ', 'ד', 'ק'], []);
    expect(tz!.changes).toEqual([{ radical: 1, change: 'metathesis', noteIndex: null }]);
    expect(tz!.parts.slice(1, 3)).toEqual([
      { text: n('צְ'), kind: 'root', radical: 1 },
      { text: n('טַ'), kind: 'pattern' },
    ]);
    const zd = breakDown('הִזְדַּקֵּן', 'past.3ms', 'hitpael', ['ז', 'ק', 'ן'], []);
    expect(zd!.changes).toEqual([{ radical: 1, change: 'metathesis', noteIndex: null }]);
    expect(zd!.parts[2]).toEqual({ text: n('דַּ'), kind: 'pattern' });
    const dd = breakDown('הִדַּבֵּר', 'past.3ms', 'hitpael', ['ד', 'ב', 'ר'], []);
    expect(dd!.changes).toEqual([{ radical: 1, change: 'assimilated', noteIndex: null }]);
    expect(dd!.parts.map((p) => p.kind)).toEqual(['pattern', 'root', 'root', 'root']);
    // A regular root keeps the plain reading; a non-sibilant root gets no swap.
    expect(breakDown('הִתְלַבֵּשׁ', 'past.3ms', 'hitpael', ['ל', 'ב', 'שׁ'], [])!.changes).toEqual([]);
    expect(breakDown('הִלְתַבֵּשׁ', 'past.3ms', 'hitpael', ['ל', 'ב', 'שׁ'], [])).toBeNull();
    // The rules belong to Hitpa'el only.
    expect(breakDown('דִּבֵּר', 'past.3ms', 'piel', ['ד', 'ב', 'ר'], [])!.changes).toEqual([]);
  });

  it("combines one Hitpa'el rule with one note variant", () => {
    const bd = breakDown('הִשְׁתַּוֵּיתִי', 'past.1s', 'hitpael', ['שׁ', 'ו', 'ה'], [FINAL_WEAK]);
    expect(bd!.changes).toEqual([
      { radical: 1, change: 'metathesis', noteIndex: null },
      { radical: 3, change: 'vowel-letter', noteIndex: 0 },
    ]);
  });

  it('labels a missing radical by the kind of its note (synthetic: Pa\'al יִפֹּל, נ־פ־ל)', () => {
    const assimilates: RootNote = { text: 'The initial radical of this word is assimilated in some forms.', radical: 1 };
    const bd = breakDown('יִפֹּל', 'future.3ms', 'paal', ['נ', 'פ', 'ל'], [assimilates]);
    expect(bd!.changes).toEqual([{ radical: 1, change: 'assimilated', noteIndex: 0 }]);
    // An 'assimilated' note licenses only the missing letter, never a vowel letter.
    expect(breakDown('יוּפֹּל', 'future.3ms', 'paal', ['נ', 'פ', 'ל'], [assimilates])).toBeNull();
    // A 'disappears' note on the same missing נ says dropped, not assimilated.
    const dropped = breakDown('יִפֹּל', 'future.3ms', 'paal', ['נ', 'פ', 'ל'], [INITIAL_WEAK]);
    expect(dropped!.changes).toEqual([{ radical: 1, change: 'dropped', noteIndex: 0 }]);
    expect(breakDown('יִפֹּל', 'future.3ms', 'paal', ['נ', 'פ', 'ל'], [])).toBeNull();
  });

  describe('initial נ assimilated (real forms of 44-lehakir נ־כ־ר and 1286-lehinaten נ־ת־ן)', () => {
    // The notes come through the page parser, so the radical is the one the subject phrase names.
    const page = (...sentences: string[]): RootNote[] =>
      parsePealimPage(`<p>Root: נ - כ - ר</p>${sentences.map((t) => `<p>${t}</p>`).join('')}`).rootNotes;
    const NKR = ['נ', 'כ', 'ר'];
    const NTN = ['נ', 'ת', 'ן'];
    const nkrNotes = page('The first radical of this word can assimilate with the second radical in inflected forms.');
    const ntnNotes = page(
      'The first radical of this word can assimilate with the second radical in inflected forms.',
      'The final radical of this word can assimilate with the suffix in inflected forms.',
    );
    const ASSIMILATED_1 = [{ radical: 1, change: 'assimilated', noteIndex: 0 }];

    it('drops the נ, labels it assimilated, and keeps the dagesh on radical 2', () => {
      const hifil = breakDown('הִכִּיר', 'past.3ms', 'hifil', NKR, nkrNotes);
      expect(hifil!.parts).toEqual([
        { text: n('הִ'), kind: 'pattern' },
        { text: n('כִּ'), kind: 'root', radical: 2 },
        { text: n('י'), kind: 'pattern' },
        { text: n('ר'), kind: 'root', radical: 3 },
      ]);
      expect(hifil!.changes).toEqual(ASSIMILATED_1);
      const hufal = breakDown('הֻכַּר', 'past.3ms', 'hufal', NKR, nkrNotes);
      expect(hufal!.parts).toEqual([
        { text: n('הֻ'), kind: 'pattern' },
        { text: n('כַּ'), kind: 'root', radical: 2 },
        { text: n('ר'), kind: 'root', radical: 3 },
      ]);
      expect(hufal!.changes).toEqual(ASSIMILATED_1);
      const nifal = breakDown('נִתַּן', 'past.3ms', 'nifal', NTN, ntnNotes);
      expect(nifal!.parts).toEqual([
        { text: n('נִ'), kind: 'pattern' },
        { text: n('תַּ'), kind: 'root', radical: 2 },
        { text: n('ן'), kind: 'root', radical: 3 },
      ]);
      expect(nifal!.changes).toEqual(ASSIMILATED_1);
    });

    it('explains the other real forms the same way', () => {
      const rows: [string, FormSlot, Binyan, string[], RootNote[], string[]][] = [
        ['הִכִּירָה', 'past.3fs', 'hifil', NKR, nkrNotes, ['pattern', 'root2', 'pattern', 'root3', 'suffix']],
        ['אַכִּיר', 'future.1s', 'hifil', NKR, nkrNotes, ['prefix', 'root2', 'pattern', 'root3']],
        ['הַכִּירוּ!', 'imperative.2mp', 'hifil', NKR, nkrNotes, ['pattern', 'root2', 'pattern', 'root3', 'suffix']],
        ['הֻכְּרָה', 'past.3fs', 'hufal', NKR, nkrNotes, ['pattern', 'root2', 'root3', 'suffix']],
        ['הֻכַּרְנוּ', 'past.1p', 'hufal', NKR, nkrNotes, ['pattern', 'root2', 'root3', 'suffix']],
        ['אֻכַּר', 'future.1s', 'hufal', NKR, nkrNotes, ['prefix', 'root2', 'root3']],
        ['נִתָּן', 'present.ms', 'nifal', NTN, ntnNotes, ['pattern', 'root2', 'root3']],
        ['נִתְּנָה', 'past.3fs', 'nifal', NTN, ntnNotes, ['pattern', 'root2', 'root3', 'suffix']],
        ['נִתָּנוֹת', 'present.fp', 'nifal', NTN, ntnNotes, ['pattern', 'root2', 'root3', 'suffix']],
      ];
      for (const [form, slot, binyan, radicals, notes, want] of rows) {
        const bd = breakDown(form, slot, binyan, radicals, notes);
        expect(shape(bd!.parts), form).toEqual(want);
        expect(bd!.changes, form).toEqual(ASSIMILATED_1);
        expect(bd!.parts.find((p) => p.radical === 2)!.text, form).toContain('ּ'); // dagesh where the נ merged
      }
    });

    it('explains nothing without the note; the נ־ת־ן forms where radical 3 also merges with the suffix need both notes', () => {
      expect(breakDown('הִכִּיר', 'past.3ms', 'hifil', NKR, [])).toBeNull();
      // נִתַּנּוּ / נִתַּתִּי change radical 1 and radical 3 by two different notes: only the last (two-note) tier reads them.
      const both = [
        { radical: 1, change: 'assimilated', noteIndex: 0 },
        { radical: 3, change: 'assimilated', noteIndex: 1 },
      ];
      expect(breakDown('נִתַּנּוּ', 'past.1p', 'nifal', NTN, ntnNotes)).toEqual({
        parts: [
          { text: n('נִ'), kind: 'pattern' },
          { text: n('תַּ'), kind: 'root', radical: 2 },
          { text: n('נּוּ'), kind: 'suffix' },
        ],
        changes: both,
      });
      expect(breakDown('נִתַּתִּי', 'past.1s', 'nifal', NTN, ntnNotes)!.changes).toEqual(both);
      // One of the two notes alone does not explain them.
      expect(breakDown('נִתַּתִּי', 'past.1s', 'nifal', NTN, ntnNotes.slice(0, 1))).toBeNull();
      expect(breakDown('נִתַּתִּי', 'past.1s', 'nifal', NTN, ntnNotes.slice(1))).toBeNull();
      // The future keeps its נ (with dagesh), so it reads plainly with no change.
      expect(breakDown('יִנָּתֵן', 'future.3ms', 'nifal', NTN, ntnNotes)!.changes).toEqual([]);
    });
  });

  describe('final-ה roots: past "she" with the old feminine ת and the infinitive in -וֹת', () => {
    const DROPPED_3 = [{ radical: 3, change: 'dropped', noteIndex: 0 }];

    it('shows the feminine ת and the וֹת as pattern letters, radical 3 dropped by the note', () => {
      const past = breakDown('בָּכְתָה', 'past.3fs', 'paal', ['ב', 'כ', 'ה'], [FINAL_WEAK]);
      expect(past!.parts).toEqual([
        { text: n('בָּ'), kind: 'root', radical: 1 },
        { text: n('כְ'), kind: 'root', radical: 2 },
        { text: n('תָ'), kind: 'pattern' },
        { text: n('ה'), kind: 'suffix' },
      ]);
      expect(past!.changes).toEqual(DROPPED_3);
      const inf = breakDown('לִבְכּוֹת', 'infinitive', 'paal', ['ב', 'כ', 'ה'], [FINAL_WEAK]);
      expect(inf!.parts).toEqual([
        { text: n('לִ'), kind: 'prefix' },
        { text: n('בְ'), kind: 'root', radical: 1 },
        { text: n('כּ'), kind: 'root', radical: 2 },
        { text: n('וֹת'), kind: 'pattern' },
      ]);
      expect(inf!.changes).toEqual(DROPPED_3);
    });

    it('explains the other real forms the same way', () => {
      const rows: [string, FormSlot, Binyan, string[], string[]][] = [
        ['הָיְתָה', 'past.3fs', 'paal', ['ה', 'י', 'ה'], ['root1', 'root2', 'pattern', 'suffix']],
        ['כָּבְתָה', 'past.3fs', 'paal', ['כ', 'ב', 'ה'], ['root1', 'root2', 'pattern', 'suffix']],
        ['אִנְּתָה', 'past.3fs', 'piel', ['א', 'נ', 'ה'], ['root1', 'root2', 'pattern', 'suffix']],
        ['שִׁנְּתָה', 'past.3fs', 'piel', ['שׁ', 'נ', 'ה'], ['root1', 'root2', 'pattern', 'suffix']],
        ['אֻנְּתָה', 'past.3fs', 'pual', ['א', 'נ', 'ה'], ['root1', 'root2', 'pattern', 'suffix']],
        ['שֻׁנְּתָה', 'past.3fs', 'pual', ['שׁ', 'נ', 'ה'], ['root1', 'root2', 'pattern', 'suffix']],
        ['לִהְיוֹת', 'infinitive', 'paal', ['ה', 'י', 'ה'], ['prefix', 'root1', 'root2', 'pattern']],
        ['לִכְבּוֹת', 'infinitive', 'paal', ['כ', 'ב', 'ה'], ['prefix', 'root1', 'root2', 'pattern']],
        ['לְאַנּוֹת', 'infinitive', 'piel', ['א', 'נ', 'ה'], ['prefix', 'root1', 'root2', 'pattern']],
        ['לְשַׁנּוֹת', 'infinitive', 'piel', ['שׁ', 'נ', 'ה'], ['prefix', 'root1', 'root2', 'pattern']],
      ];
      for (const [form, slot, binyan, radicals, want] of rows) {
        const bd = breakDown(form, slot, binyan, radicals, [FINAL_WEAK]);
        expect(shape(bd!.parts), form).toEqual(want);
        expect(bd!.changes, form).toEqual(DROPPED_3);
        expect(bd!.parts.map((p) => p.text).join(''), form).toBe(n(form));
      }
      // Hitpa'el שׁ־נ־ה also needs the binyan's metathesis rule: one rule + one note variant.
      for (const [form, slot] of [['הִשְׁתַּנְּתָה', 'past.3fs'], ['לְהִשְׁתַּנּוֹת', 'infinitive']] as const) {
        const bd = breakDown(form, slot, 'hitpael', ['שׁ', 'נ', 'ה'], [FINAL_WEAK]);
        expect(bd!.changes, form).toEqual([{ radical: 1, change: 'metathesis', noteIndex: null }, ...DROPPED_3]);
        expect(bd!.parts.filter((p) => p.kind === 'pattern').map((p) => p.text).join(' '), form).toBe(
          slot === 'past.3fs' ? n('הִ תַּ תָ') : n('הִ תַּ וֹת'),
        );
      }
    });

    it('uses the feminine ת and -וֹת only when a note drops radical 3', () => {
      const BKH = ['ב', 'כ', 'ה'];
      expect(breakDown('בָּכְתָה', 'past.3fs', 'paal', BKH, [])).toBeNull();
      expect(breakDown('לִבְכּוֹת', 'infinitive', 'paal', BKH, [])).toBeNull();
      // The Hitpa'el metathesis rule alone does not open them either: it drops no radical.
      expect(breakDown('הִשְׁתַּנְּתָה', 'past.3fs', 'hitpael', ['שׁ', 'נ', 'ה'], [])).toBeNull();
      expect(breakDown('לְהִשְׁתַּנּוֹת', 'infinitive', 'hitpael', ['שׁ', 'נ', 'ה'], [])).toBeNull();
      // A note that drops another radical, or only assimilates radical 3, does not open them.
      expect(breakDown('בָּכְתָה', 'past.3fs', 'paal', BKH, [INITIAL_WEAK])).toBeNull();
      const assimilates3: RootNote = { text: 'The final radical of this word can assimilate with the suffix in inflected forms.', radical: 3 };
      expect(breakDown('בָּכְתָה', 'past.3fs', 'paal', BKH, [assimilates3])).toBeNull();
      expect(breakDown('לִבְכּוֹת', 'infinitive', 'paal', BKH, [assimilates3])).toBeNull();
      // The other final-ה slots keep their readings: radical 3 plain in בָּכָה, a vowel letter in בָּכִיתִי.
      expect(breakDown('בָּכָה', 'past.3ms', 'paal', BKH, [FINAL_WEAK])!.changes).toEqual([]);
      expect(breakDown('בָּכִיתִי', 'past.1s', 'paal', BKH, [FINAL_WEAK])!.changes).toEqual([
        { radical: 3, change: 'vowel-letter', noteIndex: 0 },
      ]);
    });
  });

  describe("templatesIfNoted: Hif'il without its hiriq-yod only for a root whose note says radical 3 disappears", () => {
    const PNH = ['פ', 'נ', 'ה'];
    const BYN = ['ב', 'י', 'ן'];
    // 217-lehavin's real notes: radical 2 disappears, radical 3 can assimilate with the suffix, the polel note.
    const lehavinNotes: RootNote[] = [
      MIDDLE_WEAK,
      { text: 'The final radical of this word can assimilate with the suffix in inflected forms.', radical: 3 },
      { text: 'The middle radical of this word is weak. This word is conjugated according to the polel model.', radical: 2 },
    ];

    it('reads the yod-less form with the note, and gives no breakdown without a note on radical 3', () => {
      expect(breakDown('הִפְנָה', 'past.3ms', 'hifil', PNH, [FINAL_WEAK])!.changes).toEqual([]);
      expect(breakDown('הִפְנוּ', 'past.3p', 'hifil', PNH, [FINAL_WEAK])!.changes).toEqual([{ radical: 3, change: 'dropped', noteIndex: 0 }]);
      for (const [form, slot] of [['הִפְנָה', 'past.3ms'], ['יַפְנֶה', 'future.3ms'], ['הִפְנוּ', 'past.3p'], ['מַפְנֶה', 'present.ms']] as const) {
        expect(breakDown(form, slot, 'hifil', PNH, []), form).toBeNull();
        expect(breakDown(form, slot, 'hifil', PNH, [INITIAL_WEAK]), form).toBeNull(); // a note on another radical
        expect(breakDown(form, slot, 'hifil', PNH, [{ text: FINAL_WEAK.text, radical: null }]), form).toBeNull();
      }
    });

    it('opens only on a note that says radical 3 disappears, not on one that says it assimilates', () => {
      const assimilates3: RootNote = { text: 'The final radical of this word can assimilate with the suffix in inflected forms.', radical: 3 };
      expect(breakDown('הִפְנָה', 'past.3ms', 'hifil', PNH, [assimilates3])).toBeNull();
    });

    it('keeps hollow הֵבִין (ב־י־ן) as radical 2 dropped + pattern י, with or without a note on radical 3', () => {
      const want = {
        parts: [
          { text: n('הֵ'), kind: 'pattern' },
          { text: n('בִ'), kind: 'root', radical: 1 },
          { text: n('י'), kind: 'pattern' },
          { text: n('ן'), kind: 'root', radical: 3 },
        ],
        changes: [{ radical: 2, change: 'dropped', noteIndex: 0 }],
      };
      expect(breakDown('הֵבִין', 'past.3ms', 'hifil', BYN, [MIDDLE_WEAK])).toEqual(want);
      // The real 217-lehavin notes include one that licenses a change on radical 3 (assimilation): the yod-less
      // templates stay closed, so the י is not read as radical 2.
      expect(breakDown('הֵבִין', 'past.3ms', 'hifil', BYN, lehavinNotes)).toEqual(want);
      expect(breakDown('מֵבִין', 'present.ms', 'hifil', BYN, lehavinNotes)!.changes).toEqual(want.changes);
    });
  });

  describe('round C gates: geminate and polel readings need their model note, two-note readings come last', () => {
    const GEMINATE: RootNote = {
      text: 'The middle and final radicals of this word are identical. This word is conjugated according to the geminate root model.',
      radical: null,
    };
    const GEMINATE_POLEL: RootNote = {
      text: 'The middle and final radicals of this word are identical. This word is conjugated according to the polel model.',
      radical: null,
    };
    const WEAK_POLEL: RootNote = { text: 'The middle radical of this word is weak. This word is conjugated according to the polel model.', radical: 2 };
    const SBB = ['ס', 'ב', 'ב'];
    const QVM = ['ק', 'ו', 'ם'];
    /** Real forms of 1294-lasov, 1295-lehisov, 1298-lehasev (ס־ב־ב) that only the geminate reading explains. */
    const GEMINATE_FORMS: [string, FormSlot, Binyan][] = [
      ['אֶסֹּב', 'future.1s', 'paal'],
      ['סַבּוֹתָ', 'past.2ms', 'paal'],
      ['נָסַב', 'past.3ms', 'nifal'],
      ['נְסַבּוֹתִי', 'past.1s', 'nifal'],
      ['הֵסֵב', 'past.3ms', 'hifil'],
      ['מֵסֵב', 'present.ms', 'hifil'],
      ['הוּסַב', 'past.3ms', 'hufal'],
    ];

    it('reads model notes with noteModels and leaves noteLicence as it was (nothing)', () => {
      expect(noteLicence(GEMINATE, 3)).toEqual([]);
      expect(noteLicence(GEMINATE_POLEL, 3)).toEqual([]);
      expect(noteLicence(WEAK_POLEL, 3)).toEqual([]);
      expect(noteModels(GEMINATE, 3)).toEqual(['geminate']);
      expect(noteModels(GEMINATE_POLEL, 3)).toEqual(['geminate', 'polel']);
      expect(noteModels(WEAK_POLEL, 3)).toEqual(['polel']);
      expect(noteModels(MIDDLE_WEAK, 3)).toEqual([]);
      expect(noteModels(FIRST_GUTTURAL, 3)).toEqual([]);
      expect(noteModels(GEMINATE, 4)).toEqual([]); // a four-radical root has no such model
    });

    it('gives the geminate forms no breakdown without a note that says radicals 2 and 3 are identical', () => {
      for (const [form, slot, binyan] of GEMINATE_FORMS) {
        expect(breakDown(form, slot, binyan, SBB, [GEMINATE]), form).not.toBeNull();
        expect(breakDown(form, slot, binyan, SBB, []), form).toBeNull();
        expect(breakDown(form, slot, binyan, SBB, [FIRST_GUTTURAL]), form).toBeNull();
        expect(breakDown(form, slot, binyan, SBB, [WEAK_POLEL]), form).toBeNull();
        expect(breakDown(form, slot, binyan, SBB, [{ ...GEMINATE, text: 'The middle and final radicals…' }]), form).toBeNull();
      }
    });

    it("reads geminate merging only in Pa'al, Nif'al, Hif'il and Huf'al (synthetic Pi'el סִב, Pu'al סֻב, Hitpa'el הִסְתַּב)", () => {
      for (const [form, binyan] of [['סִב', 'piel'], ['סֻב', 'pual'], ['הִסְתַּב', 'hitpael']] as const) {
        expect(breakDown(form, 'past.3ms', binyan, SBB, [GEMINATE, GEMINATE_POLEL]), form).toBeNull();
        expect(breakDown(form, 'past.3ms', binyan, SBB, [GEMINATE]), form).toBeNull();
      }
      // The same shape in a geminate binyan is read: Nif'al נָסַב.
      expect(breakDown('נָסַב', 'past.3ms', 'nifal', SBB, [GEMINATE])!.changes).toEqual([{ radical: 2, change: 'assimilated', noteIndex: 0 }]);
    });

    it('needs the root letters to agree with the note: 5425-lehachchil כ־ח־ל has the geminate note, and stays unexplained', () => {
      const notes: RootNote[] = [{ text: 'The middle radical of this word is guttural; this affects the adjacent vowels.', radical: 2 }, GEMINATE];
      for (const [form, slot] of [['הֵכֵל', 'past.3ms'], ['יָכֵל', 'future.3ms'], ['מֵכֵל', 'present.ms']] as const) {
        expect(breakDown(form, slot, 'hifil', ['כ', 'ח', 'ל'], notes), form).toBeNull();
      }
    });

    it('reads the polel templates only with a polel note that fits the root', () => {
      // Geminate polel (1296-lesovev): the geminate-model note alone does not open the polel templates.
      expect(breakDown('סוֹבֵב', 'past.3ms', 'piel', SBB, [GEMINATE_POLEL])!.changes).toEqual([]);
      for (const notes of [[], [GEMINATE], [MIDDLE_WEAK], [WEAK_POLEL]]) {
        expect(breakDown('סוֹבֵב', 'past.3ms', 'piel', SBB, notes), JSON.stringify(notes)).toBeNull();
      }
      // Weak-middle polel (1878-lekomem): the "disappears" note alone, or a geminate polel note, does not open it.
      expect(breakDown('קוֹמֵם', 'past.3ms', 'piel', QVM, [MIDDLE_WEAK, WEAK_POLEL])!.changes).toEqual([
        { radical: 2, change: 'dropped', noteIndex: 0 },
        { radical: 3, change: 'doubled', noteIndex: 1 },
      ]);
      for (const notes of [[], [MIDDLE_WEAK], [GEMINATE_POLEL], [MIDDLE_WEAK, GEMINATE_POLEL]]) {
        expect(breakDown('קוֹמֵם', 'past.3ms', 'piel', QVM, notes), JSON.stringify(notes)).toBeNull();
      }
      // A binyan with no polel templates never uses them: a polel-shaped Pa'al present stays unexplained.
      expect(breakDown('קוֹמֵם', 'present.ms', 'paal', QVM, [MIDDLE_WEAK, WEAK_POLEL])).toBeNull();
      // A consonantal ו/י (Pi'el קִיֵּם) is still not read as anything.
      expect(breakDown('קִיֵּם', 'past.3ms', 'piel', QVM, [MIDDLE_WEAK, WEAK_POLEL])).toBeNull();
    });

    it('keeps every earlier reading first: a regular Pi\'el of a polel root and the plain Pa\'al past stay plain', () => {
      // 391-legashesh ג־שׁ־שׁ has the geminate polel note and a regular Pi'el; 1294-lasov's past סָבַב is regular.
      expect(breakDown('גִּשֵּׁשׁ', 'past.3ms', 'piel', ['ג', 'שׁ', 'שׁ'], [GEMINATE_POLEL])!.changes).toEqual([]);
      expect(breakDown('סָבַב', 'past.3ms', 'paal', SBB, [GEMINATE, GEMINATE_POLEL])!.changes).toEqual([]);
      // Hif'il הֵבִין (217-lehavin's notes include the polel note): still radical 2 dropped + pattern י.
      const lehavin: RootNote[] = [
        MIDDLE_WEAK,
        { text: 'The final radical of this word can assimilate with the suffix in inflected forms.', radical: 3 },
        WEAK_POLEL,
      ];
      expect(breakDown('הֵבִין', 'past.3ms', 'hifil', ['ב', 'י', 'ן'], lehavin)!.changes).toEqual([{ radical: 2, change: 'dropped', noteIndex: 0 }]);
      // 365-lehagen ג־נ־ן: a one-note reading (radical 3 merged, by the final-assimilates note) explained הֵגַנְתִּי before
      // round C and still does; the geminate reading (radical 2 merged) comes only after it.
      const lehagen: RootNote[] = [
        GEMINATE_POLEL,
        { text: 'The final radical of this word can assimilate with the suffix in inflected forms.', radical: 3 },
        GEMINATE,
      ];
      expect(breakDown('הֵגַנְתִּי', 'past.1s', 'hifil', ['ג', 'נ', 'ן'], lehagen)).toEqual({
        parts: [
          { text: n('הֵ'), kind: 'pattern' },
          { text: n('גַ'), kind: 'root', radical: 1 },
          { text: n('נְ'), kind: 'root', radical: 2 },
          { text: n('תִּי'), kind: 'suffix' },
        ],
        changes: [{ radical: 3, change: 'assimilated', noteIndex: 1 }],
      });
    });

    it('tries two notes only after every one-note reading (synthetic: unpointed Pa\'al past ידו, י־ד־ה)', () => {
      // One note reads it (radical 3 dropped before the ending ו); a bare י could also be read as radical 1 written as a
      // vowel letter by the second note. The one-note reading wins.
      expect(breakDown('ידו', 'past.3p', 'paal', ['י', 'ד', 'ה'], [FINAL_WEAK, INITIAL_WEAK])).toEqual({
        parts: [
          { text: 'י', kind: 'root', radical: 1 },
          { text: 'ד', kind: 'root', radical: 2 },
          { text: 'ו', kind: 'suffix' },
        ],
        changes: [{ radical: 3, change: 'dropped', noteIndex: 0 }],
      });
      // Real 788-lehodot Hif'il אוֹדֶה keeps its one-note reading (radical 1 a vowel letter, ה radical 3).
      expect(breakDown('אוֹדֶה', 'future.1s', 'hifil', ['י', 'ד', 'ה'], [FINAL_WEAK, INITIAL_WEAK])!.changes).toEqual([
        { radical: 1, change: 'vowel-letter', noteIndex: 1 },
      ]);
    });

    it('never pairs two variants of one note, or two notes on one radical', () => {
      // תּוֹדוּ needs radical 1 and radical 3 changed: one note on radical 3 cannot do both.
      expect(breakDown('תּוֹדוּ', 'future.2mp', 'hifil', ['י', 'ד', 'ה'], [FINAL_WEAK])).toBeNull();
      expect(breakDown('תּוֹדוּ', 'future.2mp', 'hifil', ['י', 'ד', 'ה'], [INITIAL_WEAK])).toBeNull();
      // Two notes on radical 1 (872-lehatzit י־צ־ת: initial disappears, first assimilates) do not pair, so הִצַּתִּי, which
      // would also need its final ת merged with the suffix, stays unexplained.
      const yzt: RootNote[] = [
        { text: 'The first radical of this word can assimilate with the second radical in inflected forms.', radical: 1 },
        INITIAL_WEAK,
      ];
      expect(breakDown('הִצַּתִּי', 'past.1s', 'hifil', ['י', 'צ', 'ת'], yzt)).toBeNull();
    });
  });

  it('never drops a radical that no note names', () => {
    expect(breakDown('קַמְתִּי', 'past.1s', 'paal', ['ק', 'ו', 'ם'], [])).toBeNull();
    expect(breakDown('קַמְתִּי', 'past.1s', 'paal', ['ק', 'ו', 'ם'], [FINAL_WEAK])).toBeNull();
  });

  it('round-trips every fixture form it explains, and reports coverage', () => {
    for (const [slug, voice, binyan] of FIXTURES) {
      const e = entries.find((x) => x.slug === slug)!;
      const radicals = rootRadicals(e.root);
      const notes = notesOf(slug);
      const forms = formsOf(e, voice);
      let explained = 0;
      for (const [slot, form] of forms) {
        const bd = breakDown(form, slot, binyan, radicals, notes);
        if (!bd) continue;
        explained++;
        const want = n(form).replace(/[!‎‏‪-‮⁦-⁩]/g, '');
        expect(bd.parts.map((p) => p.text).join(''), `${slug} ${slot}`).toBe(want);
      }
      console.log(`breakdown coverage ${slug} ${voice} (${binyan}): ${explained}/${forms.length}`);
    }
  });
});
