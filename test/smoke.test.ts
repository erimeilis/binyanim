import { expect, it } from 'vitest';
import app from '../src/worker/index';

it('health', async () => {
  const res = await app.request('/api/health', {}, { DB: {} as any, ASSETS: {} as any });
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ ok: true });
});
