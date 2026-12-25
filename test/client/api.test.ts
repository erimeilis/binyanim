import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchRoot, fetchRoots, fetchSearch, fetchShape, fetchShapeCounts } from '@/src/client/api';
import type { RootView } from '@/src/shared/types';

const root: RootView = { key: 'דבר', root: 'ד־ב־ר', radicals: ['ד', 'ב', 'ר'], notes: [], verbs: [], words: [] };
const g = globalThis as unknown as { fetch: typeof fetch };
const realFetch = g.fetch;

afterEach(() => {
  g.fetch = realFetch;
});

describe('fetchRoot', () => {
  it('gives null for a root the site does not have', async () => {
    const fetchSpy = vi.fn(async () => new Response('{"error":"not found"}', { status: 404 }));
    g.fetch = fetchSpy as unknown as typeof fetch;
    expect(await fetchRoot('כתב')).toBeNull();
    expect(fetchSpy).toHaveBeenCalledWith('/api/root/' + encodeURIComponent('כתב'));
  });
});

describe('languages', () => {
  const spy = () => {
    const f = vi.fn(async (_url: string) => new Response(JSON.stringify({ ...root, lang: 'uk' }), { status: 200 }));
    g.fetch = f as unknown as typeof fetch;
    return f;
  };
  it('names the language in every request but the English ones', async () => {
    const f = spy();
    await fetchRoot('דבר', 'uk');
    await fetchRoots('ד', 'ro');
    await fetchSearch('a b', 'uk');
    await fetchSearch('a b');
    expect(f.mock.calls.map((c) => c[0])).toEqual(['/api/root/%D7%93%D7%91%D7%A8?lang=uk', '/api/roots?letter=%D7%93&lang=ro', '/api/search?q=a+b&words=1&lang=uk', '/api/search?q=a+b&words=1']);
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
    expect(spy).toHaveBeenCalledWith('/api/mishkalim', expect.anything());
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
