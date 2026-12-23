import { describe, expect, it } from 'vitest';
import { parseLang, splitLang, withLang } from '../../src/shared/lang';

describe('language of an address', () => {
  it('splits the prefix off, and only an exact uk or ro segment is one', () => {
    expect(splitLang('/uk/r/דבר')).toEqual({ lang: 'uk', path: '/r/דבר' });
    expect(splitLang('/uk')).toEqual({ lang: 'uk', path: '/' });
    expect(splitLang('/uk/')).toEqual({ lang: 'uk', path: '/' });
    expect(splitLang('/uk//roots')).toEqual({ lang: 'uk', path: '/roots' });
    expect(splitLang('/uk//')).toEqual({ lang: 'uk', path: '/' });
    expect(splitLang('//roots')).toEqual({ lang: 'en', path: '/roots' });
    expect(splitLang('/ro/roots')).toEqual({ lang: 'ro', path: '/roots' });
    for (const p of ['/', '/ukr', '/UK', '/en/roots', '/roots/uk']) expect(splitLang(p)).toEqual({ lang: 'en', path: p });
  });
  it('puts the prefix on, English having none', () => {
    expect(withLang('uk', '/')).toBe('/uk');
    expect(withLang('ro', '/search?q=a')).toBe('/ro/search?q=a');
    expect(withLang('uk', '/?x=1#a')).toBe('/uk?x=1#a');
    expect(withLang('en', '/roots')).toBe('/roots');
  });
  it('reads unknown codes as English', () => {
    expect(['uk', 'ro', 'en', 'xx', '', null, undefined].map(parseLang)).toEqual(['uk', 'ro', 'en', 'en', 'en', 'en', 'en']);
  });
});
