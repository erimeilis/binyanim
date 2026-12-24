import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { FAMILIES, SHAPES } from '../../content/shapes';
import { TEXT } from '../../content/text';
import App from '../../src/client/App';
import { LangProvider } from '../../src/client/lang';
import { MishkalimContent } from '../../src/client/pages/MishkalimPage';
import type { Lang } from '../../src/shared/lang';
import type { ShapeCounts } from '../../src/shared/types';

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' })[ch]!);
const counts: ShapeCounts = Object.fromEntries(SHAPES.map((s, i) => [s.id, { words: 10 + i * 7, masculine: 0, masculineOt: 0 }]));
const page = (props: { counts?: ShapeCounts; failed?: boolean; narrow?: boolean } = {}, lang: Lang = 'en') =>
  renderToString(<LangProvider lang={lang}><MishkalimContent {...props} /></LangProvider>);
const prefix = (lang: Lang) => (lang === 'en' ? '' : `/${lang}`);
const linksTo = (html: string, id: string, lang: Lang = 'en') => html.split(`href="${prefix(lang)}/mishkalim/${id}"`).length - 1;
const svgOf = (html: string) => /<svg[^>]*class="[^"]*wheel[^"]*"[^>]*>.*?<\/svg>/s.exec(html)![0];
/** The opening tag of the link to a shape. */
const linkTag = (html: string, id: string) => new RegExp(`<a[^>]*href="/mishkalim/${id}"[^>]*>`).exec(html)![0];

describe('MishkalimContent', () => {
  it('links every one of the 58 shapes to its page, once, from the wheel', () => {
    const html = page({ counts });
    const svg = svgOf(html);
    for (const s of SHAPES) {
      expect(linksTo(html, s.id), s.id).toBe(1);
      expect(linksTo(svg, s.id), s.id).toBe(1);
      expect(svg, s.id).toContain(s.template);
    }
  });
  it('names each family in Hebrew and in the language of the page, and the neutral sector', () => {
    for (const lang of ['en', 'uk'] as const) {
      const html = page({ counts }, lang);
      for (const f of FAMILIES) {
        expect(html, f.id).toContain(f.hebrew);
        expect(html, f.id).toContain(TEXT[lang].mishkalim.family[f.id]);
      }
      expect(html).toContain(TEXT[lang].mishkalim.other);
      expect(linksTo(html, 'qittul', lang)).toBe(1);
    }
  });
  it('shows the template root in the centre, as Hebrew', () => {
    expect(svgOf(page())).toMatch(/<text[^>]*lang="he"[^>]*>ק־ט־ל<\/text>/);
  });
  it('explains itself: heading, intro, what families and sizes mean, and the note on ־וֹת plurals with its source', () => {
    const html = page({ counts });
    const t = TEXT.en.mishkalim;
    expect(html).toMatch(new RegExp(`<h1[^>]*>${esc(t.heading)}</h1>`));
    for (const line of [t.tendency, t.size, t.outer, t.pluralsSource]) expect(html, line).toContain(esc(line));
    // Sentences that name Hebrew words are split around them: compare the text without its tags.
    const plain = html.replace(/<[^>]+>/g, '');
    for (const line of [t.intro, t.pluralsHeading, t.plurals]) expect(plain, line).toContain(esc(line));
    // Hebrew words inside a sentence stand in their own direction.
    expect(html).toMatch(/<bdi dir="rtl" lang="he"[^>]*>חַלּוֹנוֹת<\/bdi>/);
    expect(html).not.toContain(esc(t.failed));
  });
  it("names the binyan in the link of an action-noun pattern, and the number of the pattern's words in every link", () => {
    const html = page({ counts });
    for (const [id, binyan] of [['qtila', "Pa'al"], ['hiqqatlut', "Nif'al"], ['qittul', "Pi'el"], ['haqtala', "Hif'il"], ['aqtala', "Hif'il"], ['hitqatlut', "Hitpa'el"]]) {
      expect(linkTag(html, id), id).toContain(esc(TEXT.en.words.actionNouns(binyan)));
    }
    expect(linkTag(html, 'qattal')).not.toContain('action nouns');
    expect(linkTag(html, 'qattal')).toContain(esc(TEXT.en.mishkalim.words(counts.qattal.words)));
    expect(linkTag(page(), 'qattal')).not.toContain('words');
  });
  it('keeps every link when the counts did not load, and says so', () => {
    const html = page({ failed: true });
    for (const s of SHAPES) expect(linksTo(html, s.id), s.id).toBe(1);
    expect(html).toContain(esc(TEXT.en.mishkalim.failed));
    expect(html).toContain('role="alert"');
    // Nothing claims that sizes mean counts when there are none.
    expect(html).not.toContain(esc(TEXT.en.mishkalim.size));
  });
  it('on a narrow screen draws the inner ring and lists the other 44 shapes by sector', () => {
    const html = page({ counts, narrow: true });
    const svg = svgOf(html);
    const lists = html.slice(html.indexOf('</svg>'));
    for (const s of SHAPES) {
      expect(linksTo(html, s.id), s.id).toBe(1);
      expect(linksTo(svg, s.id), s.id).toBe(s.ring === 'inner' ? 1 : 0);
      if (s.ring === 'outer') expect(lists, s.id).toContain(s.template);
    }
    // One list per sector that has outer shapes: actions, people, instruments, conditions, qualities, other.
    const headings = [...lists.matchAll(/<h3[^>]*>(.*?)<\/h3>/gs)].map((m) => m[1]);
    expect(headings).toHaveLength(6);
    expect(headings.at(-1)).toContain(TEXT.en.mishkalim.other);
    expect(page({ counts }).includes('<h3')).toBe(false);
  });
});

describe('the header', () => {
  const header = (pathname: string) => {
    vi.stubGlobal('window', { location: { pathname, search: '' }, matchMedia: () => ({ matches: false }) });
    try {
      const html = renderToString(<App />);
      return { html, header: /<header[^>]*>(.*?)<\/header>/s.exec(html)![1] };
    } finally {
      vi.unstubAllGlobals();
    }
  };
  it('links to the wheel after the roots, and marks it on both mishkalim pages', () => {
    const tag = (h: string, href: string) => new RegExp(`<a[^>]*href="${href}"[^>]*>`).exec(h)![0];
    for (const [path, current] of [['/mishkalim', true], ['/mishkalim/qittul', true], ['/roots', false], ['/', false]] as const) {
      const { header: h } = header(path);
      expect(h, path).toMatch(/<nav[^>]*>.*href="\/roots".*href="\/mishkalim"[^>]*>.*Mishkalim.*<\/nav>/s);
      expect(tag(h, '/mishkalim').includes('aria-current="true"'), path).toBe(current);
    }
    expect(tag(header('/roots').header, '/roots')).toContain('aria-current="true"');
    // Both links give way on a narrow row, so their text is cut short and never runs under the search or the language.
    for (const href of ['/roots', '/mishkalim']) expect(tag(header('/').header, href)).toMatch(/class="[^"]*\bmin-w-0 shrink\b/);
    expect(tag(header('/uk/mishkalim').header, '/uk/mishkalim')).toContain('aria-current="true"');
  });
  it('shows the wheel on /mishkalim and a pattern on /mishkalim/<id>', () => {
    expect(header('/mishkalim').html).toContain(esc(TEXT.en.mishkalim.heading));
    expect(header('/mishkalim/qittul').html).toContain(esc(TEXT.en.mishkalim.back));
    expect(header('/mishkalim/nope').html).toContain(TEXT.en.notFound.heading);
  });
});
