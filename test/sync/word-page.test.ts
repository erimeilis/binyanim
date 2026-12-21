import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseWordPage } from '../../scripts/sync/word-page';

const page = (slug: string) => parseWordPage(readFileSync(`test/fixtures/word-${slug}.html`, 'utf8'));

const shell = (body: string) => `<div class="container"><h2 class="page-header">Inflection of x</h2>${body}</div>`;

describe('parseWordPage', () => {
  it.each([
    ['2832-sviva', { pos: 'noun', gender: 'feminine', pattern: 'ktila', patternKey: 'qtila' }],
    ['6000-dibur', { pos: 'noun', gender: 'masculine', pattern: 'kittul', patternKey: 'qittul' }],
    ['3026-hitkadmut', { pos: 'noun', gender: 'feminine', pattern: 'hitkattlut', patternKey: 'hitqatlut' }],
    ['6910-saviv', { pos: 'preposition', gender: null, pattern: 'katil', patternKey: null }],
    ['7453-nesibati', { pos: 'adjective', gender: null, pattern: null, patternKey: null }],
  ])('reads the type line of %s', (slug, expected) => {
    expect(page(slug)).toEqual(expected);
  });

  it('reads a gender given after a dash, with no pattern ("Noun – feminine")', () => {
    expect(parseWordPage(shell('<p>Noun – feminine</p>'))).toEqual({ pos: 'noun', gender: 'feminine', pattern: null, patternKey: null });
    expect(parseWordPage(shell('<p>Noun – masculine</p>')).gender).toBe('masculine');
  });

  it('reads only the paragraph right after the heading, never another one ("See also")', () => {
    const none = { pos: null, gender: null, pattern: null, patternKey: null };
    expect(parseWordPage(shell('<div>x</div><p>See also</p>'))).toEqual(none);
    expect(parseWordPage('<p>Adjective</p>')).toEqual(none);
    expect(parseWordPage(shell('<p>See also</p>'))).toEqual(none);
    expect(parseWordPage(shell('<p>Cardinal numeral</p>')).pos).toBe('cardinal numeral');
  });

  it('gives nothing for a page without a type line', () => {
    expect(parseWordPage('<html><body><p>Root: ס - ב - ב</p></body></html>')).toEqual({
      pos: null, gender: null, pattern: null, patternKey: null,
    });
  });
});
