import { describe, expect, it } from 'vitest';
import { canonicalRootHref, hrefFor, pageKey, parseRoute, popScrollsToTop, startHref, switchPath } from '../../src/client/router';

describe('root keys written another way', () => {
  const dvr = encodeURIComponent('דבר');
  it('parses `/r/ד־ב־ר`, a pointed and a non-NFC key to the bare NFC key', () => {
    for (const k of ['ד־ב־ר', 'ד-ב-ר', 'דִּבֵּר', '\u05D3\u05BC\u05B4\u05D1\u05BC\u05B5\u05E8']) {
      expect(parseRoute('/r/' + encodeURIComponent(k), ''), k).toEqual({ name: 'root', key: 'דבר', binyan: null, slug: null, form: null });
      expect(parseRoute('/r/' + encodeURIComponent(k) + '/piel/2-ledaber', '')).toMatchObject({ key: 'דבר', binyan: 'piel' });
    }
    expect(parseRoute('/r/' + encodeURIComponent('\uFB2Aבר'), '')).toMatchObject({ key: 'שׁבר'.normalize('NFC') });
  });
  it('gives the canonical href to put in the address bar, or null when it is already canonical', () => {
    expect(canonicalRootHref('/r/' + encodeURIComponent('ד־ב־ר'), '')).toBe('/r/' + dvr);
    expect(canonicalRootHref('/r/' + encodeURIComponent('ד־ב־ר') + '/piel/2-ledaber', '?form=past.1s')).toBe(`/r/${dvr}/piel/2-ledaber?form=past.1s`);
    expect(canonicalRootHref('/r/' + dvr, '')).toBeNull();
    expect(canonicalRootHref(`/r/${dvr}/piel/2-ledaber`, '?form=past.1s')).toBeNull();
    expect(canonicalRootHref('/roots', '')).toBeNull();
  });
  it('keeps the original query string: a canonical path with extra parameters is left alone', () => {
    expect(canonicalRootHref('/r/' + dvr, '?utm_source=x')).toBeNull();
    expect(canonicalRootHref(`/r/${dvr}/piel/2-ledaber`, '?utm_source=x&form=past.1s')).toBeNull();
    expect(canonicalRootHref('/r/' + encodeURIComponent('ד־ב־ר'), '?utm_source=x')).toBe(`/r/${dvr}?utm_source=x`);
    expect(canonicalRootHref('/r/' + encodeURIComponent('ד־ב־ר') + '/piel/2-ledaber', '?utm_source=x&form=past.1s'))
      .toBe(`/r/${dvr}/piel/2-ledaber?utm_source=x&form=past.1s`);
  });
  it('agrees with the Worker on a malformed escape: not a root', () => {
    expect(parseRoute('/r/' + dvr + '%E0', '').name).toBe('notFound');
    expect(parseRoute('/r/' + dvr + '/piel/2-ledaber%E0', '').name).toBe('notFound');
    expect(canonicalRootHref('/r/' + dvr + '%E0', '')).toBeNull();
    expect(canonicalRootHref('/search', '?q=x')).toBeNull();
  });
  it('agrees with the Worker on a key with a character a root may not hold: not a root, no rewrite', () => {
    for (const k of ['abcדבר123', 'דבר!', 'ד ב ר', 'a/b', 'x']) {
      for (const path of ['/r/' + encodeURIComponent(k), '/r/' + encodeURIComponent(k) + '/piel/2-ledaber']) {
        expect(parseRoute(path, '').name, path).toBe('notFound');
        expect(canonicalRootHref(path, '?utm_source=x')).toBeNull();
      }
    }
  });
});

describe('popScrollsToTop', () => {
  it('keeps the scroll on a fragment-only popstate (a #note-N link, or Back from one)', () => {
    expect(popScrollsToTop('/r/x/piel/1-a?form=past.1s', '/r/x/piel/1-a', '?form=past.1s')).toBe(false);
  });
  it('scrolls to the top when the page changes', () => {
    expect(popScrollsToTop('/r/x/piel/1-a', '/r/x', '')).toBe(true);
    expect(popScrollsToTop('/r/x/piel/1-a?form=past.1s', '/r/x/piel/1-a', '')).toBe(true);
  });
});

describe('parseRoute', () => {
  it('parses a root verb URL', () => {
    expect(parseRoute('/r/' + encodeURIComponent('דבר') + '/piel/2-ledaber', '')).toEqual({ name: 'root', key: 'דבר', binyan: 'piel', slug: '2-ledaber', form: null });
  });
  it('parses a bare root', () => {
    expect(parseRoute('/r/' + encodeURIComponent('דבר'), '')).toEqual({ name: 'root', key: 'דבר', binyan: null, slug: null, form: null });
  });
  it('parses home, roots, letter and search', () => {
    expect(parseRoute('/', '')).toEqual({ name: 'home' });
    expect(parseRoute('/roots', '')).toEqual({ name: 'roots', letter: null });
    expect(parseRoute('/roots/ד', '')).toEqual({ name: 'roots', letter: 'ד' });
    expect(parseRoute('/search', '?q=' + encodeURIComponent('דיברתי'))).toEqual({ name: 'search', q: 'דיברתי' });
  });
  it('rejects unknown paths and binyanim', () => {
    expect(parseRoute('/r/x/notabinyan/1', '').name).toBe('notFound');
    expect(parseRoute('/nope', '').name).toBe('notFound');
    expect(parseRoute('/r/x/piel', '').name).toBe('notFound');
  });
});

describe('hrefFor', () => {
  it('inverts parseRoute and encodes Hebrew', () => {
    expect(hrefFor(parseRoute('/roots/ד', ''))).toBe('/roots/' + encodeURIComponent('ד'));
    const p = '/r/' + encodeURIComponent('דבר') + '/piel/2-ledaber';
    expect(hrefFor(parseRoute(p, ''))).toBe(p);
    expect(hrefFor({ name: 'home' })).toBe('/');
    expect(hrefFor({ name: 'roots', letter: null })).toBe('/roots');
    expect(hrefFor({ name: 'search', q: 'דבר' })).toBe('/search?q=' + encodeURIComponent('דבר'));
  });
});

describe('round trips', () => {
  it('search URL', () => {
    const r = parseRoute('/search', '?q=' + encodeURIComponent('דיברתי'));
    const [path, qs] = hrefFor(r).split('?');
    expect(parseRoute(path, '?' + qs)).toEqual(r);
  });
  it('root key with Hebrew', () => {
    const r = { name: 'root', key: 'כתב', binyan: null, slug: null, form: null } as const;
    expect(parseRoute(hrefFor(r), '')).toEqual(r);
  });
  it('root key with an encoded slash', () => {
    // A slash is not a root-key character (see "a character a root may not hold"); it round-trips in the slug.
    expect(hrefFor({ name: 'root', key: 'a/b', binyan: 'paal', slug: '1-x/y', form: null })).toBe('/r/a%2Fb/paal/1-x%2Fy');
    const r = { name: 'root', key: 'דבר', binyan: 'paal', slug: '1-x/y', form: null } as const;
    expect(hrefFor(r)).toBe(`/r/${encodeURIComponent('דבר')}/paal/1-x%2Fy`);
    expect(parseRoute(hrefFor(r), '')).toEqual(r);
  });
  it('rejects a roots letter outside the 22', () => {
    expect(parseRoute('/roots/x', '').name).toBe('notFound');
    expect(parseRoute('/roots/' + encodeURIComponent('ך'), '').name).toBe('notFound');
  });
});

describe('root form param', () => {
  const p = '/r/' + encodeURIComponent('דבר') + '/piel/2-ledaber';
  it('parses a valid slot', () => {
    expect(parseRoute(p, '?form=past.1s')).toEqual({ name: 'root', key: 'דבר', binyan: 'piel', slug: '2-ledaber', form: 'past.1s' });
    expect(parseRoute(p, '?form=infinitive')).toMatchObject({ form: 'infinitive' });
  });
  it('ignores an invalid slot, and a form without a verb', () => {
    expect(parseRoute(p, '?form=past.9x')).toEqual({ name: 'root', key: 'דבר', binyan: 'piel', slug: '2-ledaber', form: null });
    expect(parseRoute(p, '?form=')).toMatchObject({ name: 'root', form: null });
    expect(parseRoute('/r/' + encodeURIComponent('דבר'), '?form=past.1s')).toEqual({ name: 'root', key: 'דבר', binyan: null, slug: null, form: null });
  });
  it('round-trips', () => {
    const r = { name: 'root', key: 'דבר', binyan: 'piel', slug: '2-ledaber', form: 'future.3fp' } as const;
    expect(hrefFor(r)).toBe(p + '?form=future.3fp');
    const [path, qs] = hrefFor(r).split('?');
    expect(parseRoute(path, '?' + qs)).toEqual(r);
  });
  it('drops the form from a bare root href', () => {
    expect(hrefFor({ name: 'root', key: 'דבר', binyan: null, slug: null, form: 'past.1s' })).toBe('/r/' + encodeURIComponent('דבר'));
  });
});

describe('pageKey', () => {
  it('is the same for one root whatever verb or form is open, and differs between pages', () => {
    const root = { name: 'root' as const, key: 'דבר', binyan: null, slug: null, form: null };
    const open = { ...root, binyan: 'piel' as const, slug: '2-ledaber', form: 'past.1s' as const };
    expect(pageKey(open)).toBe(pageKey(root));
    expect(pageKey({ ...root, key: 'כתב' })).not.toBe(pageKey(root));
    expect(pageKey({ name: 'roots', letter: null })).not.toBe(pageKey({ name: 'roots', letter: 'א' }));
    expect(pageKey({ name: 'search', q: 'a' })).not.toBe(pageKey({ name: 'search', q: 'b' }));
  });
});

describe('pageKey for a not-found page', () => {
  it('differs from home, so leaving it for home resets page state', () => {
    expect(pageKey({ name: 'notFound' })).not.toBe(pageKey({ name: 'home' }));
  });
});

describe('languages', () => {
  const dvr = encodeURIComponent('דבר');
  it('parses prefixed paths like unprefixed ones; a wrong prefix is not a page', () => {
    expect(parseRoute('/uk', '')).toEqual({ name: 'home' });
    expect(parseRoute('/uk/', '')).toEqual({ name: 'home' });
    expect(parseRoute('/uk/roots', '')).toEqual({ name: 'roots', letter: null });
    expect(parseRoute(`/ro/r/${dvr}/piel/2-ledaber`, '?form=past.1s')).toMatchObject({ name: 'root', key: 'דבר', form: 'past.1s' });
    for (const p of ['/UK', '/ukr', '/en/roots', '/uk/ro']) expect(parseRoute(p, ''), p).toEqual({ name: 'notFound' });
  });
  it('builds hrefs and canonical hrefs in the language', () => {
    expect(hrefFor({ name: 'home' }, 'uk')).toBe('/uk');
    expect(hrefFor({ name: 'search', q: 'a b' }, 'ro')).toBe('/ro/search?q=a%20b');
    expect(canonicalRootHref('/uk/r/' + encodeURIComponent('ד־ב־ר'), '?x=1')).toBe(`/uk/r/${dvr}?x=1`);
    expect(canonicalRootHref('/uk/r/' + dvr, '')).toBeNull();
  });
  it('switches a path between languages, never into a third one', () => {
    expect(switchPath('/uk/roots', 'ro')).toBe('/ro/roots');
    expect(switchPath('/uk', 'en')).toBe('/');
    expect(switchPath('/', 'uk')).toBe('/uk');
    expect(switchPath('/uk/ro', 'en')).toBe('/');
    expect(switchPath('/uk/ro/roots', 'en')).toBe('/');
    expect(switchPath('/uk/ro', 'ro')).toBe('/ro/ro');
  });
  it('sends only the bare home page to the remembered language', () => {
    expect(startHref('/', '', 'uk')).toBe('/uk');
    expect(startHref('/', '?utm=1', 'ro')).toBe('/ro?utm=1');
    expect(startHref('/', '', 'en')).toBeNull();
    expect(startHref('/', '', null)).toBeNull();
    expect(startHref('/roots', '', 'uk')).toBeNull();
    expect(startHref('/uk', '', 'en')).toBeNull();
  });
});

describe('the mishkalim pages', () => {
  it('reads the wheel and a shape, under any language', () => {
    expect(parseRoute('/mishkalim', '')).toEqual({ name: 'mishkalim' });
    expect(parseRoute('/mishkalim/', '')).toEqual({ name: 'mishkalim' });
    expect(parseRoute('/ro/mishkalim', '')).toEqual({ name: 'mishkalim' });
    expect(parseRoute('/mishkalim/qittul', '')).toEqual({ name: 'mishkal', id: 'qittul' });
    expect(parseRoute('/uk/mishkalim/qittul', '')).toEqual({ name: 'mishkal', id: 'qittul' });
    expect(parseRoute('/mishkalim/qotel-s', '?x=1')).toEqual({ name: 'mishkal', id: 'qotel-s' });
  });
  it('knows no shape outside the wheel', () => {
    for (const p of ['/mishkalim/nope', '/mishkalim/qittul/x', '/mishkalim/QITTUL', '/mishkalim/miqtalayim', '/mishkalim/constructor', '/mishkal/qittul', '/mishkalim/%E0%A4%A']) {
      expect(parseRoute(p, ''), p).toEqual({ name: 'notFound' });
    }
  });
  it('writes their addresses, which read back as the same pages', () => {
    expect(hrefFor({ name: 'mishkalim' })).toBe('/mishkalim');
    expect(hrefFor({ name: 'mishkal', id: 'qittul' })).toBe('/mishkalim/qittul');
    expect(hrefFor({ name: 'mishkalim' }, 'ro')).toBe('/ro/mishkalim');
    expect(hrefFor({ name: 'mishkal', id: 'qotel-s' }, 'ro')).toBe('/ro/mishkalim/qotel-s');
    for (const lang of ['en', 'ro'] as const) {
      for (const route of [{ name: 'mishkalim' }, { name: 'mishkal', id: 'qotel-s' }] as const) {
        expect(parseRoute(hrefFor(route, lang), '')).toEqual(route);
      }
    }
  });
  it('keys each shape as a page of its own', () => {
    expect(pageKey({ name: 'mishkal', id: 'qittul' })).toBe('/mishkalim/qittul');
    expect(pageKey({ name: 'mishkalim' })).toBe('/mishkalim');
  });
  it('switches language in place', () => {
    expect(switchPath('/uk/mishkalim/qittul', 'ro')).toBe('/ro/mishkalim/qittul');
    expect(switchPath('/mishkalim', 'uk')).toBe('/uk/mishkalim');
  });
});
