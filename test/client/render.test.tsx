import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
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
  it('Footer credits Pealim with a link', () => {
    const html = renderToString(<Footer />);
    expect(html).toContain('Verb forms from Pealim (');
    expect(html).toContain('href="https://www.pealim.com"');
  });
  it('SearchBox has an auto-direction input', () => {
    expect(renderToString(<SearchBox />)).toContain('dir="auto"');
  });
  it('Home lists all seven arms, search, endings and the roots link', () => {
    const html = renderToString(<Home />);
    for (const b of BINYANIM) {
      expect(html).toContain(b.name.replace("'", '&#x27;'));
      expect(html).toContain(b.hebrew);
    }
    expect(html.match(/data-arm="/g)).toHaveLength(7);
    expect(html).toContain('href="/roots"');
    expect(html).toContain('dir="auto"');
    expect(html).toContain('Endings by tense and person');
    expect(html).toContain('ים');
  });
});
