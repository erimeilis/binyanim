import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/client/App';
import BinyanBadge, { WARMTH } from '../../src/client/components/BinyanBadge';
import EndingsTable from '../../src/client/components/EndingsTable';
import Footer from '../../src/client/components/Footer';
import SearchBox from '../../src/client/components/SearchBox';
import Home from '../../src/client/pages/Home';
import { BINYANIM } from '../../content/binyanim';
import { TEXT } from '../../content/text';
import WordCard from '../../src/client/components/WordCard';
import { LangProvider } from '../../src/client/lang';
import type { Lang } from '../../src/shared/lang';
import type { WordView } from '../../src/shared/types';

describe('render', () => {
  it('EndingsTable shows one tense tab at a time, Present first, with person labels', () => {
    const html = renderToString(<EndingsTable />);
    const tabs = [...html.matchAll(/role="tab"[^>]*>([^<]*)</g)].map((m) => m[1]);
    expect(tabs).toEqual(['Present', 'Past', 'Future', 'Imperative', 'Infinitive']);
    expect(html).toMatch(/aria-selected="true"[^>]*>Present</);
    expect(html).toContain('ים');
    expect(html).toContain('m. pl.');
    expect(html).not.toContain('תי');
    expect(html).not.toContain('present ·');
  });
  it('BinyanBadge names the count, fills its ring n/7 of the way and marks productive roots', () => {
    const one = renderToString(<BinyanBadge count={1} />);
    const five = renderToString(<BinyanBadge count={5} />);
    expect(one).toContain('aria-label="in 1 of the 7 binyanim"');
    expect(five).toContain('aria-label="in 5 of the 7 binyanim, productive"');
    const dash = (html: string) => Number(/stroke-dasharray="([\d.]+) /.exec(html)![1]);
    expect(dash(five) / dash(one)).toBeCloseTo(5);
    expect(one).toContain('fill-transparent');
    expect(five).not.toContain('fill-transparent');
  });
  it('BinyanBadge warms with the count: a different arc colour for each of 1 to 7', () => {
    const arcs = [1, 2, 3, 4, 5, 6, 7].map((n) => {
      const html = renderToString(<BinyanBadge count={n} />);
      expect(html).toContain(WARMTH[n - 1].arc);
      return WARMTH[n - 1].arc;
    });
    expect(new Set(arcs).size).toBe(7);
  });
  it('Footer names Pealim as the main source, and who made the site with the current year', () => {
    const html = renderToString(<Footer />);
    expect(html).toContain('href="https://www.pealim.com"');
    expect(html).toContain('href="https://redshoes.pro"');
    const shown = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    expect(shown).toBe(`Main source: pealim.com Made by redshoes.pro · ${new Date().getFullYear()}`);
  });
  it('SearchBox offers its own clear button only when there is text, and a line that lights up in use', () => {
    expect(renderToString(<SearchBox />)).not.toContain('aria-label="Clear search"');
    const filled = renderToString(<SearchBox initial="כתב" />);
    expect(filled).toContain('aria-label="Clear search"');
    // The field and its clear button are controls: their focus line is the one rule in styles.css.
    expect(filled).toMatch(/<div class="control field/);
    // A label may hold one control only: it wraps the icon, not the clear button.
    expect(filled).toMatch(/<label for="[^"]+"><svg[^>]*>.*?<\/svg><\/label><input/);
    expect(readFileSync('src/client/styles.css', 'utf8')).toMatch(/\.control:has\(input:focus\)::after \{\s*background: var\(--lit\);/);
  });
  it('SearchBox has an auto-direction input', () => {
    const html = renderToString(<SearchBox />);
    expect(html).toContain('dir="auto"');
    expect(html).toContain('aria-label="Search"');
  });
  it('Home lists all seven arms, search and endings', () => {
    const html = renderToString(<Home />);
    for (const b of BINYANIM) {
      expect(html).toContain(b.name.replace("'", '&#x27;'));
      expect(html).toContain(b.hebrew);
    }
    expect(html.match(/data-arm="/g)).toHaveLength(7);
    expect(html).toContain('dir="auto"');
    expect(html).toContain('Endings by tense and person');
    expect(html).toContain('ים');
  });
  it('an empty search page shows its own search box and the header shows none', () => {
    vi.stubGlobal('window', { location: { pathname: '/search', search: '?q=%20' }, matchMedia: () => ({ matches: false }) });
    try {
      const html = renderToString(<App />);
      const header = /<header[^>]*>(.*?)<\/header>/s.exec(html)![1];
      expect(header).not.toContain('type="search"');
      expect(html.match(/type="search"/g)).toHaveLength(1);
      expect(html).toContain('in Hebrew or English');
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it.each(['/', '/roots'])('renders the header and route-appropriate search on %s', (pathname) => {
    vi.stubGlobal('window', { location: { pathname, search: '' }, matchMedia: () => ({ matches: false }) });
    try {
      const html = renderToString(<App />);
      const header = /<header[^>]*>(.*?)<\/header>/s.exec(html)![1];
      expect(header).toMatch(/<a[^>]*href="\/"[^>]*><svg[^>]*>.*?<\/svg><span[^>]*>Binyanimator<\/span><\/a>/s);
      // "Browse roots", shortened to "Roots" under 35rem by hiding "Browse ".
      expect(header).toMatch(/<nav[^>]*>.*?<a[^>]*href="\/roots"[^>]*><span class="truncate"><span class="hidden min-\[35rem\]:inline">Browse <\/span><span[^>]*>roots<\/span><\/span><\/a>/s);
      expect(header).toMatch(/<input[^>]*type="search"[^>]*dir="auto"[^>]*aria-label="Search"/);
      // Focus follows what you see: logo, Browse roots, search, language, theme.
      const order = ['href="/"', 'href="/roots"', 'type="search"', 'name="lang"', 'aria-label="Theme'].map((s) => header.indexOf(s));
      expect(order).toEqual([...order].sort((a, b) => a - b));
      expect(order[0]).toBeGreaterThan(-1);
      // A phone opens the header field with a button; Home has its own field on the page instead, hidden once the header shows one.
      expect(header.includes('aria-label="Search" aria-expanded')).toBe(pathname !== '/');
      expect(/<main[^>]*>.*?<div class="md:hidden"><form/s.test(html)).toBe(pathname === '/');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('WordCard', () => {
  const word = (extra: Partial<WordView> = {}): WordView => ({
    slug: 'w', lemma: 'חַלּוֹן', translation: 'window', pos: 'noun', gender: 'masculine', pattern: null, patternKey: null, plural: null,
    sourceUrl: 'https://www.pealim.com/dict/w/', ...extra,
  });
  const card = (w: WordView, root?: { key: string; root: string }, lang: Lang = 'en') =>
    renderToString(<LangProvider lang={lang}><ul><WordCard word={w} root={root} /></ul></LangProvider>);

  it("shows a noun's unusual plural beside its icon, as Hebrew", () => {
    const html = card(word({ plural: 'חַלּוֹנוֹת' }));
    expect(html).toMatch(/aria-label="pl\. masculine"[^>]*><svg.*?<\/svg><\/span><bdi dir="rtl" lang="he"[^>]*>חַלּוֹנוֹת<\/bdi>/s);
    // The noun's own figure stands before its translation.
    expect(html).toMatch(/aria-label="masculine"[^>]*><svg.*?<\/svg><\/span><p>window<\/p>/s);
    // Neither ending, here the dual, is unusual too, for either gender.
    for (const gender of ['masculine', 'feminine'] as const) expect(card(word({ gender, plural: 'מִסְפָּרַיִם' }))).toContain('מִסְפָּרַיִם');
  });
  it('leaves out a plural built the usual way: ־ִים for a masculine noun, ־וֹת for a feminine one', () => {
    for (const w of [word({ plural: 'דִּבּוּרִים' }), word({ gender: 'feminine', plural: 'סְבִיבוֹת' })]) {
      expect(card(w)).not.toContain(w.plural);
      expect(card(w)).not.toContain('aria-label="pl.');
      expect(card(w)).toContain(`aria-label="${w.gender}"`);
    }
  });
  it("marks a masculine noun with ־וֹת and a feminine noun with ־ִים as taking the other gender's ending", () => {
    // The explanation is text on the card, not a hover title: a keyboard or a touch screen reads it too.
    const shown = (html: string) => /<p class="other-ending[^"]*">(.*?)<\/p>/s.exec(html)?.[1].replace(/<[^>]+>/g, '');
    expect(shown(card(word({ plural: 'חַלּוֹנוֹת' })))).toBe(TEXT.en.words.otherEnding.masculine);
    expect(shown(card(word({ gender: 'feminine', plural: 'שָׁנִים' })))).toBe(TEXT.en.words.otherEnding.feminine);
    expect(card(word({ plural: 'חַלּוֹנוֹת' }))).not.toContain('title="masculine,');
    expect(card(word({ gender: 'feminine', plural: 'סְבִיבוֹת' }))).not.toContain('with the usual');
    expect(shown(card(word({ plural: 'חַלּוֹנוֹת' }), undefined, 'uk'))).toBe(TEXT.uk.words.otherEnding.masculine);
  });
  it('never marks a noun of unknown gender, and shows nothing for a noun without a plural', () => {
    expect(card(word({ gender: null, plural: 'חַלּוֹנוֹת' }))).not.toContain('with the usual');
    const none = card(word());
    expect(none).not.toContain('pl.');
    expect(none).not.toContain('with the usual');
  });
  it('shows no plural on anything but a noun', () => {
    expect(card(word({ pos: 'adjective', plural: 'טוֹבִים' }))).not.toContain('pl.');
  });
  it("links a word of the wheel to its shape's page, with the Hebrew template beside the pattern's name", () => {
    const html = card(word({ pattern: 'kittul', patternKey: 'qittul' }));
    expect(html).toMatch(/<a href="\/mishkalim\/qittul"[^>]*>.*קִטּוּל.*kittul pattern.*<\/a>/s);
    expect(html).toContain("Pi&#x27;el action nouns");
    expect(card(word({ pattern: 'kittul', patternKey: 'qittul' }), undefined, 'ro')).toContain('href="/ro/mishkalim/qittul"');
    expect(card(word({ pos: 'adjective', gender: null, pattern: 'katil' }))).toContain('href="/mishkalim/qatil"');
  });
  it('keeps the plain note for a pattern outside the wheel', () => {
    const html = card(word({ pattern: 'miktal', patternKey: 'miqtalayim' }));
    expect(html).toContain('miktal pattern');
    expect(html).not.toContain('/mishkalim/');
  });
  it("ends with a link to the word's root when given one", () => {
    const html = card(word(), { key: 'חלל', root: 'ח־ל־ל' });
    const link = new RegExp(`<a href="/r/${encodeURIComponent('חלל')}"[^>]*>(.*?)</a>`, 's').exec(html)![1];
    expect(link.replace(/<[^>]+>/g, '')).toBe('ח־ל־ל');
    expect(link).toContain('data-radical="3"');
    expect(card(word())).not.toContain('/r/');
  });
  it('colours the letters of the root link alone, never the word or its plural', () => {
    const dibur = word({ lemma: 'דִּיבּוּר', plural: 'דִּיבּוּרוֹת', pattern: 'kittul', patternKey: 'qittul' });
    expect(card(dibur, { key: 'דבר', root: 'ד־ב־ר' }).match(/data-radical=/g)).toHaveLength(3);
    expect(card(dibur)).not.toContain('data-radical');
  });
  it("shows a noun's gender and number as named icons, not as letters", () => {
    const html = card(word({ gender: 'feminine', plural: 'שָׁנִים' }));
    expect(html).toMatch(/role="img" aria-label="feminine" title="feminine"[^>]*><svg/);
    expect(html).toMatch(/role="img" aria-label="pl\. feminine" title="pl\. feminine"[^>]*><svg/);
    expect(html.replace(/<[^>]+>/g, '')).not.toMatch(/f\.|pl\./);
    expect(card(word({ gender: null, plural: 'סְבִיבוֹת' }))).toContain('aria-label="pl."');
  });
  it('links Pealim by an icon that is named for a screen reader and on hover', () => {
    const link = /<a href="https:\/\/www\.pealim\.com[^>]*>.*?<\/a>/s.exec(card(word()))![0];
    expect(link).toContain('aria-label="Pealim"');
    expect(link).toContain('title="Pealim"');
    expect(link).toContain('<svg');
    expect(link.replace(/<[^>]+>/g, '')).toBe('');
  });
  it("leaves the pattern out on a pattern's own page, where every card would repeat it", () => {
    const html = card(word({ pattern: 'kittul', patternKey: 'qittul' }), { key: 'חלל', root: 'ח־ל־ל' });
    expect(html).not.toContain('/mishkalim/');
    expect(html).not.toContain('kittul pattern');
  });
});
