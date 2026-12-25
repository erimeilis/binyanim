import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TEXT } from '../../content/text';
import { LangProvider } from '../../src/client/lang';
import ShapePage, { ShapeContent } from '../../src/client/pages/ShapePage';
import type { Lang } from '../../src/shared/lang';
import type { ShapeView, ShapeWord } from '../../src/shared/types';

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' })[ch]!);

/** The text of a piece of HTML, without its tags. */
const shown = (html: string): string => html.replace(/<[^>]+>/g, '');

const word = (slug: string, extra: Partial<ShapeWord> = {}): ShapeWord => ({
  slug, lemma: slug, translation: `meaning of ${slug}`, pos: 'noun', gender: 'masculine', pattern: 'kittul', patternKey: 'qittul', plural: null,
  sourceUrl: null, rootKey: 'דבר', root: 'ד־ב־ר', ...extra,
});
const page = (id: string, initial: ShapeView | null | undefined, lang: Lang = 'en') =>
  renderToString(<LangProvider lang={lang}><ShapePage id={id} initial={initial} /></LangProvider>);

describe('ShapePage', () => {
  const qittul: ShapeView = { id: 'qittul', words: [word('a', { plural: 'דִּבּוּרִים' }), word('b', { rootKey: 'ספר', root: 'ס־פ־ר', plural: 'סִפּוּרוֹת' })] };

  it("heads the page with the template, Pealim's name, the family and the meaning line", () => {
    const html = page('qittul', qittul);
    const h1 = /<h1[^>]*>(.*?)<\/h1>/s.exec(html)![1];
    expect(h1).toMatch(/^<span[^>]*dir="rtl" lang="he"/);
    expect(shown(h1)).toBe('קִטּוּלkittul pattern');
    expect(h1).not.toContain('data-radical');
    expect(html).toContain('Family');
    expect(html).toContain('Actions');
    expect(html).toContain('פעולות');
    expect(html).toContain(esc(TEXT.en.mishkalim.meaning.qittul));
    expect(html).not.toContain(esc(TEXT.en.mishkalim.noFamily));
  });
  it("names the binyan of an action-noun pattern once, in that binyan's zone colour", () => {
    const html = page('qittul', qittul);
    expect(html).toMatch(new RegExp(`data-binyan="piel"[^>]*style="color:var\\(--active-text\\)"[^>]*>${esc(TEXT.en.mishkalim.meaning.qittul!)}`));
    expect(html).not.toContain(esc("Pi'el action nouns"));
    expect(page('hiqqatlut', { id: 'hiqqatlut', words: [] })).toMatch(/data-binyan="nifal"[^>]*style="color:var\(--arm-passive\)"/);
    expect(page('qattal', { id: 'qattal', words: [] })).not.toContain('data-binyan');
  });
  it('says a pattern has no single meaning when it has no family and no meaning line', () => {
    const html = page('qetel', { id: 'qetel', words: [] });
    expect(html).toContain(esc(TEXT.en.mishkalim.noFamily));
    expect(html).not.toContain('Family');
    // A meaning line without a family stands alone.
    const ish = page('qtaltal', { id: 'qtaltal', words: [] });
    expect(ish).toContain(esc(TEXT.en.mishkalim.meaning.qtaltal));
    expect(ish).not.toContain(esc(TEXT.en.mishkalim.noFamily));
  });
  it('lists nouns and adjectives as two groups under their part-of-speech titles and tones', () => {
    const html = page('qatil', {
      id: 'qatil',
      words: [word('adj', { pos: 'adjective', gender: null, pattern: 'katil', patternKey: null }), word('noun', { pattern: 'katil', patternKey: 'qatil' })],
    });
    expect(html.indexOf('Nouns')).toBeGreaterThan(-1);
    expect(html.indexOf('Nouns')).toBeLessThan(html.indexOf('Adjectives'));
    expect(html).toContain('--tone:var(--noun)');
    expect(html).toContain('--tone:var(--adjective)');
    expect(/<h1[^>]*>(.*?)<\/h1>/s.exec(html)![1]).toContain('katil pattern');
  });
  it('keeps the words in the order given (by root), each with a link to its root', () => {
    const html = page('qittul', qittul);
    expect(html.indexOf('meaning of a')).toBeLessThan(html.indexOf('meaning of b'));
    expect(html).toContain(`href="/r/${encodeURIComponent('דבר')}"`);
    expect(html).toContain(`href="/r/${encodeURIComponent('ספר')}"`);
    expect(shown(html)).toContain('ס־פ־ר');
    expect(html).toContain(esc(TEXT.en.mishkalim.words(2)));
  });
  it('writes each word by hand under its printed form, without points', () => {
    const html = page('qittul', { id: 'qittul', words: [word('a', { lemma: 'אִיבּוּד' })] });
    expect(html).toMatch(/אִיבּוּד<\/span><span class="hand[^"]*">איבוד<\/span>/);
  });
  it('counts the masculine nouns with a plural that take ־וֹת', () => {
    expect(page('qittul', qittul)).toContain(esc(TEXT.en.mishkalim.masculineOt(1, 2)));
    const none = page('qittul', { id: 'qittul', words: [word('a'), word('f', { gender: 'feminine', plural: 'סְבִיבוֹת' }), word('u', { gender: null, plural: 'אַלּוֹנוֹת' })] });
    expect(none).not.toContain('masculine nouns here');
    const adjective = page('qatil', { id: 'qatil', words: [word('x', { pos: 'adjective', pattern: 'katil', patternKey: null, plural: 'טוֹבוֹת' })] });
    expect(adjective).not.toContain('masculine nouns here');
  });
  it('says so when the pattern has no words', () => {
    const html = page('mequla', { id: 'mequla', words: [] });
    expect(html).toContain(esc(TEXT.en.mishkalim.empty));
    expect(html).toContain('mequla');
  });
  it('links back to the wheel, in the language', () => {
    expect(page('qittul', qittul)).toMatch(new RegExp(`<a href="/mishkalim"[^>]*>[^<]*${TEXT.en.mishkalim.back}`));
    expect(page('qittul', { ...qittul, lang: 'uk' }, 'uk')).toContain('href="/uk/mishkalim"');
  });
  it('shows the heading while the words load, and an error when they fail', () => {
    const loading = page('qittul', undefined);
    expect(shown(loading)).toContain('קִטּוּל');
    expect(loading).toContain(TEXT.en.loading);
    const failed = renderToString(<ShapeContent id="qittul" data={undefined} error />);
    expect(failed).toContain(esc(TEXT.en.mishkalim.shapeFailed));
    expect(failed).toContain('role="alert"');
    expect(failed).not.toContain(TEXT.en.loading);
  });
  it("shows the site's not-found view for a shape the API does not know", () => {
    const html = page('qittul', null);
    expect(html).toContain(TEXT.en.notFound.heading);
    expect(shown(html)).not.toContain('קִטּוּל');
  });
  it('marks meanings still in English on a page in another language', () => {
    const html = page('qittul', { id: 'qittul', lang: 'uk', words: [word('a', { english: true }), word('b', { translation: 'слово' })] }, 'uk');
    expect(html).toContain('<p lang="en">meaning of a</p>');
    expect(html).toContain('<p>слово</p>');
    expect(html).toContain(TEXT.uk.mishkalim.family.actions);
  });
});
