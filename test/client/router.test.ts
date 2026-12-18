import { describe, expect, it } from 'vitest';
import { hrefFor, parseRoute } from '../../src/client/router';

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
    const r = { name: 'root', key: 'a/b', binyan: 'paal', slug: '1-x/y', form: null } as const;
    expect(hrefFor(r)).toBe('/r/a%2Fb/paal/1-x%2Fy');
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
