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
  it('Footer credits Pealim with a link', () => {
    const html = renderToString(<Footer />);
    expect(html).toContain('Verb forms from Pealim (');
    expect(html).toContain('href="https://www.pealim.com"');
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
