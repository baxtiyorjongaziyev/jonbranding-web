// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import OpenNextCache from '@opennextjs/aws/adapters/cache.js';
import { withRegionalCache } from '@opennextjs/cloudflare/overrides/incremental-cache/regional-cache';
import { regionalCacheOptions } from './regional-cache-options';
import { HybridKvStaticIncrementalCache } from './hybrid-incremental-cache';

const waitUntil = vi.fn();

function memoryCache() {
  const responses = new Map<string, Response>();
  return {
    match: vi.fn(async (key: string) => responses.get(key)?.clone()),
    put: vi.fn(async (key: string, response: Response) => { responses.set(key, response.clone()); }),
    delete: vi.fn(async (key: string) => responses.delete(key)),
  };
}

async function flushWrites() {
  await Promise.all(waitUntil.mock.calls.map(([work]) => work));
  waitUntil.mockClear();
}

beforeEach(() => {
  vi.stubGlobal('nextVersion', '16.4.5');
  vi.stubGlobal('openNextConfig', {});
  vi.stubGlobal('__openNextAls', { getStore: () => ({}) });
  vi.stubGlobal(Symbol.for('__cloudflare-context__'), { env: {}, ctx: { waitUntil } });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); waitUntil.mockClear(); });

describe('regional cache with the installed OpenNext adapters', () => {
  it('serves 100 warm hits without KV reads while still checking tags every time', async () => {
    const region = memoryCache();
    vi.stubGlobal('caches', { open: async () => region });
    const store = { name: 'test', get: vi.fn(), set: vi.fn(), delete: vi.fn() };
    const regional = withRegionalCache(store, { ...regionalCacheOptions });
    const checkTags = vi.fn(async () => false);
    vi.stubGlobal('tagCache', { mode: 'nextMode', hasBeenRevalidated: checkTags });
    vi.stubGlobal('incrementalCache', regional);
    await regional.set('query', { kind: 'FETCH', data: { headers: {}, body: 'current', url: 'https://example.test' } }, 'fetch');
    const adapter = new OpenNextCache();
    for (let i = 0; i < 100; i++) {
      const entry = await adapter.get('query', { kind: 'FETCH', tags: ['sanity:text'] });
      expect(entry?.value).toMatchObject({ data: { body: 'current' } });
    }
    await flushWrites();
    expect(store.get).not.toHaveBeenCalled();
    expect(checkTags).toHaveBeenCalledTimes(100);
  });

  it('rejects invalidated warm pages in two regions and retains fresh regenerated content after a KV write failure', async () => {
    const regions = [memoryCache(), memoryCache()];
    let activeRegion = 0;
    vi.stubGlobal('caches', { open: async () => regions[activeRegion] });
    const expiredAt = Date.now() + 100;
    let expired = false;
    vi.stubGlobal('tagCache', {
      mode: 'nextMode',
      hasBeenRevalidated: vi.fn(async (_tags: string[], modified: number) => expired && modified < expiredAt),
    });
    const put = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(Symbol.for('__cloudflare-context__'), {
      env: { NEXT_INC_CACHE_KV: { put } }, ctx: { waitUntil },
    });
    const store = new HybridKvStaticIncrementalCache();
    const backingGet = vi.spyOn(store, 'get');
    const wrappers = regions.map(() => withRegionalCache(store, { ...regionalCacheOptions }));
    const page = (html: string) => ({ type: 'app' as const, html, revalidate: 86400,
      meta: { headers: { 'x-next-cache-tags': 'sanity:portfolio' } } });
    for (let i = 0; i < wrappers.length; i++) {
      activeRegion = i;
      await wrappers[i].set('/uz/portfolio', page('before'), 'cache');
    }
    expired = true;
    put.mockRejectedValue(new Error('KV put() limit exceeded for the day.'));
    const adapter = new OpenNextCache();
    vi.spyOn(Date, 'now').mockReturnValue(expiredAt + 1);
    for (let i = 0; i < wrappers.length; i++) {
      activeRegion = i;
      vi.stubGlobal('incrementalCache', wrappers[i]);
      // This is the real adapter's tag verdict: the old page cannot be served.
      expect(await adapter.get('/uz/portfolio', false)).toBeNull();
      await wrappers[i].set('/uz/portfolio', page('after'), 'cache');
      expect((await adapter.get('/uz/portfolio', false))?.value).toMatchObject({ html: 'after' });
    }
    expect(backingGet).not.toHaveBeenCalled();
    // Two successful warm-ups and one failed write; the other region uses backoff.
    expect(put).toHaveBeenCalledTimes(3);
  });
});
