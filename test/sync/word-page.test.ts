import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EMPTY_WORD_PAGE, parseWordPage } from '../../scripts/sync/word-page';

const page = (slug: string) => parseWordPage(readFileSync(`test/fixtures/word-${slug}.html`, 'utf8'));

const shell = (body: string) => `<div class="container"><h2 class="page-header">Inflection of x</h2>${body}</div>`;

describe('parseWordPage', () => {
  it.each([
    ['2832-sviva', { pos: 'noun', gender: 'feminine', pattern: 'ktila', patternKey: 'qtila', plural: 'סְבִיבוֹת' }],
    ['6000-dibur', { pos: 'noun', gender: 'masculine', pattern: 'kittul', patternKey: 'qittul', plural: 'דִּבּוּרִים' }],
    ['3026-hitkadmut', { pos: 'noun', gender: 'feminine', pattern: 'hitkattlut', patternKey: 'hitqatlut', plural: null }],
    ['6910-saviv', { pos: 'preposition', gender: null, pattern: 'katil', patternKey: null, plural: null }],
    ['7453-nesibati', { pos: 'adjective', gender: null, pattern: null, patternKey: null, plural: null }],
  ])('reads the type line of %s', (slug, expected) => {
    expect(page(slug)).toEqual(expected);
  });

  it('reads a gender given after a dash, with no pattern ("Noun – feminine")', () => {
    expect(parseWordPage(shell('<p>Noun – feminine</p>'))).toEqual({ pos: 'noun', gender: 'feminine', pattern: null, patternKey: null, plural: null });
    expect(parseWordPage(shell('<p>Noun – masculine</p>')).gender).toBe('masculine');
  });

  it('reads only the paragraph right after the heading, never another one ("See also")', () => {
    const none = { pos: null, gender: null, pattern: null, patternKey: null, plural: null };
    expect(parseWordPage(shell('<div>x</div><p>See also</p>'))).toEqual(none);
    expect(parseWordPage('<p>Adjective</p>')).toEqual(none);
    expect(parseWordPage(shell('<p>See also</p>'))).toEqual(none);
    expect(parseWordPage(shell('<p>Cardinal numeral</p>')).pos).toBe('cardinal numeral');
  });

  it('gives nothing for a page without a type line', () => {
    expect(parseWordPage('<html><body><p>Root: ס - ב - ב</p></body></html>')).toEqual({
      pos: null, gender: null, pattern: null, patternKey: null, plural: null,
    });
  });

  const cell = (id: string, word: string) => `<div id="${id}"><div><div><span class="menukad">${word}</span><span class="chaser"> ~ x</span></div></div></div>`;
  const noun = (cells: string) => shell(`<p>Noun – masculine</p><table><tbody><tr><td>${cells}</td></tr></tbody></table>`);

  it("reads a noun's absolute plural, not its construct or its forms with pronoun endings", () => {
    const html = noun(cell('s', 'חַלּוֹן') + cell('p', 'חַלּוֹנוֹת') + cell('pc', 'חַלּוֹנוֹת־') + cell('p-P-1s', 'חַלּוֹנוֹתַי'));
    expect(parseWordPage(html).plural).toBe('חַלּוֹנוֹת');
  });

  it('keeps the first plural when a page shows two, in NFC', () => {
    const two = `<div id="p"><div><div><span class="menukad">${'עוֹלָמוֹת'.normalize('NFD')}</span></div><div><span class="menukad">עוֹלָמִים</span></div></div></div>`;
    expect(parseWordPage(noun(two)).plural).toBe('עוֹלָמוֹת'.normalize('NFC'));
  });

  it('gives no plural for a noun whose page shows none, and none for any other part of speech', () => {
    expect(parseWordPage(noun(cell('s', 'חַלּוֹן'))).plural).toBeNull();
    expect(parseWordPage(noun('<div id="p"></div>')).plural).toBeNull();
    expect(parseWordPage(shell(`<p>Adjective</p>${cell('p', 'טוֹבִים')}`)).plural).toBeNull();
  });

  it('EMPTY_WORD_PAGE has no plural', () => {
    expect(EMPTY_WORD_PAGE.plural).toBeNull();
  });
});
