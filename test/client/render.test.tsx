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
  it('SearchBox offers its own clear button only when there is text, and a solid focus ring', () => {
    expect(renderToString(<SearchBox />)).not.toContain('aria-label="Clear search"');
    const filled = renderToString(<SearchBox initial="כתב" />);
    expect(filled).toContain('aria-label="Clear search"');
    expect(filled).toContain('focus-visible:ring-sky-700');
    expect(filled).not.toMatch(/ring-sky-\d+\/\d+/);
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
    vi.stubGlobal('window', { location: { pathname: '/search', search: '?q=%20' } });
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
    vi.stubGlobal('window', { location: { pathname, search: '' } });
    try {
      const html = renderToString(<App />);
      const header = /<header[^>]*>(.*?)<\/header>/s.exec(html)![1];
      expect(header).toMatch(/<a[^>]*href="\/"[^>]*><svg[^>]*>.*?<\/svg><span[^>]*>Binyanimator<\/span><\/a>/s);
      // "Browse roots", shortened to "Roots" under 400px by hiding "Browse ".
      expect(header).toMatch(/<nav[^>]*>.*?<a[^>]*href="\/roots"[^>]*><span><span class="hidden min-\[400px\]:inline">Browse <\/span><span[^>]*>roots<\/span><\/span><\/a>/s);
      if (pathname === '/') {
        expect(header).not.toContain('type="search"');
        expect(html).toMatch(/<main[^>]*>.*?type="search"/s);
      } else {
        expect(header).toMatch(/<input[^>]*type="search"[^>]*dir="auto"[^>]*aria-label="Search"/);
        // Focus follows what you see: logo, search (phone button, then field), Browse roots, theme.
        const at = (s: string) => header.indexOf(s);
        expect(at('href="/"')).toBeLessThan(at('aria-label="Search" aria-expanded'));
        expect(at('aria-label="Search" aria-expanded')).toBeLessThan(at('type="search"'));
        expect(at('type="search"')).toBeLessThan(at('href="/roots"'));
        expect(at('href="/roots"')).toBeLessThan(at('aria-label="Theme'));
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
