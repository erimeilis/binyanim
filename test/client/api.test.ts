import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchRoot } from '../../src/client/api';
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
