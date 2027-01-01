import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const {
  kvGetMock,
  kvDeleteMock,
  staticGetMock,
  getCloudflareContextMock,
  computeCacheKeyMock,
} = vi.hoisted(() => ({
  kvGetMock: vi.fn(),
  kvDeleteMock: vi.fn(),
  staticGetMock: vi.fn(),
  getCloudflareContextMock: vi.fn(),
  computeCacheKeyMock: vi.fn(() => 'incremental-cache/build-1/hash.cache'),
}));

vi.mock('@opennextjs/cloudflare', () => ({
  getCloudflareContext: getCloudflareContextMock,
}));

vi.mock('@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache', () => ({
  BINDING_NAME: 'NEXT_INC_CACHE_KV',
  PREFIX_ENV_NAME: 'NEXT_INC_CACHE_KV_PREFIX',
  default: {
    get: kvGetMock,
    delete: kvDeleteMock,
  },
}));

vi.mock('@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache', () => ({
  default: {
    get: staticGetMock,
  },
}));

vi.mock('@opennextjs/cloudflare/overrides/internal', () => ({
  computeCacheKey: computeCacheKeyMock,
}));

import { HybridKvStaticIncrementalCache } from './hybrid-incremental-cache';

beforeEach(() => {
  getCloudflareContextMock.mockReturnValue({
    env: { NEXT_INC_CACHE_KV: { get: kvGetMock, delete: kvDeleteMock } },
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  kvGetMock.mockReset();
  kvDeleteMock.mockReset();
  staticGetMock.mockReset();
  getCloudflareContextMock.mockReset();
  computeCacheKeyMock.mockClear();
});

describe('HybridKvStaticIncrementalCache', () => {
  it('backs off writes until UTC reset on the native daily-limit error, without blocking reads', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-30T23:59:30Z'));
    const put = vi.fn().mockRejectedValueOnce(new Error('KV put() limit exceeded for the day.'))
      .mockResolvedValue(undefined);
    getCloudflareContextMock.mockReturnValue({ env: { NEXT_INC_CACHE_KV: { put, get: kvGetMock } } });
    const cache = new HybridKvStaticIncrementalCache();
    const value = { html: 'fresh' } as never;
    await expect(cache.set('/uz', value)).resolves.toBeUndefined();
    for (let i = 0; i < 100; i++) await cache.set('/uz/' + i, value);
    expect(put).toHaveBeenCalledTimes(1);
    kvGetMock.mockResolvedValue({ value, lastModified: Date.now() });
    expect(await cache.get('/uz')).toMatchObject({ value });
    vi.setSystemTime(new Date('2026-12-31T00:00:00Z'));
    await cache.set('/uz', value);
    expect(put).toHaveBeenCalledTimes(2);
  });

  it('observes the quota response before concurrent writes in the same isolate', async () => {
    let rejectFirst!: (error: Error) => void;
    const pending = new Promise<void>((_, reject) => { rejectFirst = reject; });
    const put = vi.fn().mockReturnValueOnce(pending).mockResolvedValue(undefined);
    getCloudflareContextMock.mockReturnValue({ env: { NEXT_INC_CACHE_KV: { put } } });
    const cache = new HybridKvStaticIncrementalCache();
    const first = cache.set('/uz', {} as never);
    const second = cache.set('/ru', {} as never);
    const third = cache.set('/en', {} as never);
    rejectFirst(new Error('KV put() limit exceeded for the day.'));
    await Promise.all([first, second, third]);
    expect(put).toHaveBeenCalledTimes(1);
  });

  it('persists concurrent healthy writes rather than dropping them', async () => {
    let resolveFirst!: () => void;
    const pending = new Promise<void>((resolve) => { resolveFirst = resolve; });
    const put = vi.fn().mockReturnValueOnce(pending).mockResolvedValue(undefined);
    getCloudflareContextMock.mockReturnValue({ env: { NEXT_INC_CACHE_KV: { put } } });
    const cache = new HybridKvStaticIncrementalCache();
    const first = cache.set('/uz', { html: 'first' } as never);
    const second = cache.set('/ru', { html: 'second' } as never);
    resolveFirst();
    await Promise.all([first, second]);
    expect(put).toHaveBeenCalledTimes(2);
    expect(JSON.parse(put.mock.calls[1][1])).toMatchObject({ value: { html: 'second' } });
  });

  it('bounds waits behind a stalled put and recovers when it settles', async () => {
    vi.useFakeTimers();
    let resolveFirst!: () => void;
    const pending = new Promise<void>((resolve) => { resolveFirst = resolve; });
    const put = vi.fn().mockReturnValueOnce(pending).mockResolvedValue(undefined);
    getCloudflareContextMock.mockReturnValue({ env: { NEXT_INC_CACHE_KV: { put } } });
    const cache = new HybridKvStaticIncrementalCache();
    const first = cache.set('/uz', {} as never);
    const waiting = cache.set('/ru', {} as never);
    await vi.advanceTimersByTimeAsync(1_000);
    await expect(waiting).resolves.toBeUndefined();
    expect(put).toHaveBeenCalledTimes(1);
    resolveFirst();
    await first;
    await cache.set('/en', {} as never);
    expect(put).toHaveBeenCalledTimes(2);
  });

  it('backs off transient 429 writes for one minute and recovers', async () => {
    vi.useFakeTimers();
    const put = vi.fn().mockRejectedValueOnce({ status: 429 }).mockResolvedValue(undefined);
    getCloudflareContextMock.mockReturnValue({ env: { NEXT_INC_CACHE_KV: { put } } });
    const cache = new HybridKvStaticIncrementalCache();
    await cache.set('/uz', {} as never);
    await cache.set('/ru', {} as never);
    expect(put).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60_000);
    await cache.set('/ru', {} as never);
    expect(put).toHaveBeenCalledTimes(2);
  });

  it('falls back to static data with its original timestamp during read backoff', async () => {
    vi.useFakeTimers();
    const cache = new HybridKvStaticIncrementalCache();
    const built = { value: { type: 'app', html: 'build' }, lastModified: 1000 };
    staticGetMock.mockResolvedValue(built);
    kvGetMock.mockRejectedValueOnce({ statusCode: 429 }).mockResolvedValueOnce(null);
    expect(await cache.get('/uz')).toEqual(built);
    expect(await cache.get('/ru')).toEqual(built);
    expect(kvGetMock).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60_000);
    await cache.get('/uz');
    expect(kvGetMock).toHaveBeenCalledTimes(2);
  });

  it('uses a real miss when both stores fail and handles absent request context', async () => {
    getCloudflareContextMock.mockImplementation(() => { throw new Error('No request context'); });
    staticGetMock.mockRejectedValue(new Error('No assets'));
    const cache = new HybridKvStaticIncrementalCache();
    expect(await cache.get('/new')).toBeNull();
    await expect(cache.set('/new', {} as never)).resolves.toBeUndefined();
    await expect(cache.delete('/new')).resolves.toBeUndefined();
  });

  it('retains cache type, build and prefix separation and legacy entry timestamps', async () => {
    vi.stubEnv('OPEN_NEXT_BUILD_ID', 'build-2');
    vi.stubGlobal('__BUILD_TIMESTAMP_MS__', 1234);
    getCloudflareContextMock.mockReturnValue({
      env: { NEXT_INC_CACHE_KV: { get: kvGetMock }, NEXT_INC_CACHE_KV_PREFIX: 'preview' },
    });
    kvGetMock.mockResolvedValue({ kind: 'FETCH', data: {} });
    const cache = new HybridKvStaticIncrementalCache();
    expect(await cache.get('query', 'fetch')).toMatchObject({ lastModified: 1234 });
    expect(computeCacheKeyMock).toHaveBeenCalledWith('query', {
      prefix: 'preview', buildId: 'build-2', cacheType: 'fetch',
    });
  });

  it('backs off delete separately from reads and writes', async () => {
    vi.useFakeTimers();
    kvDeleteMock.mockRejectedValueOnce(new Error('429 Too Many Requests')).mockResolvedValue(undefined);
    const cache = new HybridKvStaticIncrementalCache();
    await cache.delete('/uz');
    await cache.delete('/ru');
    expect(kvDeleteMock).toHaveBeenCalledTimes(1);
    await cache.get('/uz');
    expect(kvGetMock).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60_000);
    await cache.delete('/ru');
    expect(kvDeleteMock).toHaveBeenCalledTimes(2);
  });

  it('does not suppress a later write after an ordinary storage failure', async () => {
    const put = vi.fn().mockRejectedValueOnce(new Error('storage unavailable')).mockResolvedValue(undefined);
    getCloudflareContextMock.mockReturnValue({ env: { NEXT_INC_CACHE_KV: { put } } });
    const cache = new HybridKvStaticIncrementalCache();
    await cache.set('/uz', {} as never);
    await cache.set('/ru', {} as never);
    expect(put).toHaveBeenCalledTimes(2);
  });

  it('prefers KV hits over static build assets', async () => {
    const cache = new HybridKvStaticIncrementalCache();
    const kvEntry = { value: { kind: 'APP_PAGE', html: 'fresh' }, lastModified: 2000 };
    kvGetMock.mockResolvedValueOnce(kvEntry);

    const result = await cache.get('/uz', 'cache');

    expect(result).toEqual(kvEntry);
    expect(staticGetMock).not.toHaveBeenCalled();
  });

  it('falls back to static build assets on KV miss without throwing', async () => {
    const cache = new HybridKvStaticIncrementalCache();
    const staticEntry = { value: { kind: 'APP_PAGE', html: 'build' }, lastModified: 1000 };
    kvGetMock.mockRejectedValueOnce(new Error('No KV Namespace'));
    staticGetMock.mockResolvedValueOnce(staticEntry);

    const result = await cache.get('/uz', 'cache');

    expect(result).toEqual(staticEntry);
    expect(staticGetMock).toHaveBeenCalledWith('/uz', 'cache');
  });

  it('writes updates to NEXT_INC_CACHE_KV with bounded expirationTtl', async () => {
    const cache = new HybridKvStaticIncrementalCache();
    const putMock = vi.fn().mockResolvedValue(undefined);
    getCloudflareContextMock.mockReturnValue({
      env: { NEXT_INC_CACHE_KV: { put: putMock } },
    });

    await cache.set('/uz/portfolio', { html: 'updated' } as never, 'cache');

    expect(putMock).toHaveBeenCalledTimes(1);
    const [key, rawBody, options] = putMock.mock.calls[0];
    expect(key).toBe('incremental-cache/build-1/hash.cache');
    expect(JSON.parse(rawBody)).toMatchObject({ value: { html: 'updated' } });
    expect(options).toEqual({ expirationTtl: 14 * 24 * 60 * 60 });
  });

  it('skips KV delete errors safely when binding is absent', async () => {
    const cache = new HybridKvStaticIncrementalCache();
    kvDeleteMock.mockRejectedValueOnce(new Error('No KV Namespace'));

    await expect(cache.delete('/uz')).resolves.toBeUndefined();
  });
});
