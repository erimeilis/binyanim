import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchRoot, fetchRoots, fetchSearch, fetchShape, fetchShapeCounts } from '../../src/client/api';
import type { RootView } from '../../src/shared/types';

const root: RootView = { key: 'דבר', root: 'ד־ב־ר', radicals: ['ד', 'ב', 'ר'], notes: [], verbs: [], words: [] };
const g = globalThis as unknown as { window?: { __ROOT__?: RootView }; fetch: typeof fetch };
const realFetch = g.fetch;

afterEach(() => {
  delete g.window;
  g.fetch = realFetch;
});

describe('fetchRoot with the root inlined by the Worker', () => {
  it('returns the inlined root and makes no API request', async () => {
    g.window = { __ROOT__: root };
    const fetchSpy = vi.fn(async () => new Response('{}'));
    g.fetch = fetchSpy as unknown as typeof fetch;
    expect(await fetchRoot('דבר')).toBe(root);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('uses the inlined root once, then asks the API', async () => {
    g.window = { __ROOT__: root };
    const fetchSpy = vi.fn(async () => new Response(JSON.stringify(root), { status: 200 }));
    g.fetch = fetchSpy as unknown as typeof fetch;
    await fetchRoot('דבר');
    expect(g.window.__ROOT__).toBeUndefined();
    expect(await fetchRoot('דבר')).toEqual(root);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('asks the API for another key', async () => {
    g.window = { __ROOT__: root };
    const fetchSpy = vi.fn(async () => new Response('{"error":"not found"}', { status: 404 }));
    g.fetch = fetchSpy as unknown as typeof fetch;
    expect(await fetchRoot('כתב')).toBeNull();
    expect(fetchSpy).toHaveBeenCalledWith('/api/root/' + encodeURIComponent('כתב'));
    expect(g.window.__ROOT__).toBe(root);
  });
});

describe('languages', () => {
  const spy = () => {
    const f = vi.fn(async (_url: string) => new Response(JSON.stringify({ ...root, lang: 'uk' }), { status: 200 }));
    g.fetch = f as unknown as typeof fetch;
    return f;
  };
  it('does not use a root inlined in another language', async () => {
    g.window = { __ROOT__: root };
    const f = spy();
    await fetchRoot('דבר', 'uk');
    expect(f).toHaveBeenCalledWith('/api/root/' + encodeURIComponent('דבר') + '?lang=uk');
    expect(g.window.__ROOT__).toBe(root);
  });
  it('uses a root inlined in the same language', async () => {
    const inlined = { ...root, lang: 'uk' as const };
    g.window = { __ROOT__: inlined };
    expect(await fetchRoot('דבר', 'uk')).toBe(inlined);
  });
  it('names the language in every request but the English ones', async () => {
    const f = spy();
    await fetchRoots('ד', 'ro');
    await fetchSearch('a b', 'uk');
    await fetchSearch('a b');
    expect(f.mock.calls.map((c) => c[0])).toEqual(['/api/roots?letter=%D7%93&lang=ro', '/api/search?q=a%20b&lang=uk', '/api/search?q=a%20b']);
  });
});

describe('the mishkalim requests', () => {
  const answer = (body: unknown, status = 200) => {
    const spy = vi.fn(async () => new Response(JSON.stringify(body), { status }));
    g.fetch = spy as unknown as typeof fetch;
    return spy;
  };
  it('asks for the counts', async () => {
    const spy = answer({ qittul: { words: 1, masculine: 1, masculineOt: 0 } });
    expect((await fetchShapeCounts()).qittul.words).toBe(1);
    expect(spy).toHaveBeenCalledWith('/api/mishkalim');
  });
  it('asks for a shape in a language; English sends none', async () => {
    const spy = answer({ id: 'qotel-s', words: [] });
    expect(await fetchShape('qotel-s')).toEqual({ id: 'qotel-s', words: [] });
    await fetchShape('qotel-s', 'uk');
    expect(spy.mock.calls.map((c) => (c as unknown[])[0])).toEqual(['/api/mishkal/qotel-s', '/api/mishkal/qotel-s?lang=uk']);
  });
  it('gives null for a shape the API does not know', async () => {
    answer({ error: 'not found' }, 404);
    expect(await fetchShape('nope')).toBeNull();
  });
  it('throws when the API fails', async () => {
    answer({}, 503);
    await expect(fetchShape('qittul')).rejects.toThrow('503');
    await expect(fetchShapeCounts()).rejects.toThrow('503');
  });
});
