import { error as logCacheError } from '@opennextjs/aws/adapters/logger.js';
import type {
  CacheEntryType,
  CacheValue,
  IncrementalCache,
  WithLastModified,
} from '@opennextjs/aws/types/overrides.js';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import {
  BINDING_NAME as KV_BINDING_NAME,
  PREFIX_ENV_NAME as KV_PREFIX_ENV_NAME,
} from '@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';
import { computeCacheKey } from '@opennextjs/cloudflare/overrides/internal';
import { KvBackoff } from './kv-backoff';

export const NAME = 'cf-kv-hybrid-incremental-cache';
// Expire runtime KV revalidation entries after 14 days so old deploy buildIds do not accumulate indefinitely.
const KV_CACHE_TTL_SECONDS = 14 * 24 * 60 * 60;
// Cache writes are best-effort. Bound waiting so a cancelled or slow request cannot
// leave other requests stuck behind its I/O. No request-scoped promise is shared.
const PUT_WAIT_MS = 1_000;
const PUT_POLL_MS = 25;
const PUT_LEASE_MS = 15_000;

type KvBinding = {
  get: <T>(key: string, type: 'json') => Promise<T | null>;
  put: (key: string, value: string, options?: { expirationTtl?: number }) => Promise<void>;
  delete: (key: string) => Promise<void>;
};

/**
 * 3-tier Free-tier friendly IncrementalCache store:
 * - Reads check Workers KV first (capturing on-demand / Sanity ISR updates),
 * - Falls back to build-time Workers Static Assets (`cdn-cgi/_next_cache`) so deploys require 0 KV writes,
 * - Writes updated entries to Workers KV with bounded TTL (no deploy bulk-PUT needed).
 */
export class HybridKvStaticIncrementalCache implements IncrementalCache {
  readonly name = NAME;
  private readonly backoff = new KvBackoff();
  private putLease?: { token: symbol; until: number };

  private async acquirePut(): Promise<symbol | null> {
    const deadline = Date.now() + PUT_WAIT_MS;
    while (this.backoff.allows('put')) {
      const now = Date.now();
      if (!this.putLease || now >= this.putLease.until) {
        const token = Symbol('put');
        this.putLease = { token, until: now + PUT_LEASE_MS };
        return token;
      }
      if (now >= deadline) return null;
      // Each caller waits in its own request context, not on another request's I/O.
      await new Promise<void>((resolve) => setTimeout(resolve, Math.min(PUT_POLL_MS, deadline - now)));
    }
    return null;
  }

  private binding() {
    const env = getCloudflareContext().env as unknown as Record<string, unknown>;
    return { kv: env[KV_BINDING_NAME] as KvBinding | undefined, prefix: env[KV_PREFIX_ENV_NAME] };
  }

  private key(key: string, cacheType?: CacheEntryType) {
    const { prefix } = this.binding();
    return computeCacheKey(key, {
      prefix: typeof prefix === 'string' ? prefix : undefined,
      buildId: process.env.OPEN_NEXT_BUILD_ID,
      cacheType,
    });
  }

  async get<CacheType extends CacheEntryType = 'cache'>(
    key: string,
    cacheType?: CacheType,
  ): Promise<WithLastModified<CacheValue<CacheType>> | null> {
    if (this.backoff.allows('get')) {
      try {
        // Read the binding directly: the upstream adapter swallows KV errors.
        const { kv } = this.binding();
        const hit = await kv?.get<WithLastModified<CacheValue<CacheType>> | CacheValue<CacheType>>(
          this.key(key, cacheType), 'json',
        );
        if (hit) {
          if ('lastModified' in hit) return hit;
          // Compatibility with build-populated entries from earlier deployments.
          const builtAt = (globalThis as typeof globalThis & { __BUILD_TIMESTAMP_MS__?: number }).__BUILD_TIMESTAMP_MS__;
          return { value: hit as CacheValue<CacheType>, lastModified: builtAt };
        }
      } catch (error) {
        this.backoff.record('get', error);
      }
    }

    try {
      return await staticAssetsIncrementalCache.get(key, cacheType);
    } catch {
      return null;
    }
  }

  async set<CacheType extends CacheEntryType = 'cache'>(
    key: string,
    value: CacheValue<CacheType>,
    cacheType?: CacheType,
  ): Promise<void> {
    const lease = await this.acquirePut();
    if (!lease) return;
    try {
      if (!this.backoff.allows('put')) return;
      const { kv } = this.binding();
      if (!kv) return;
      await kv.put(
        this.key(key, cacheType),
        JSON.stringify({
          value,
          lastModified: Date.now(),
        }),
        { expirationTtl: KV_CACHE_TTL_SECONDS },
      );
    } catch (err) {
      this.backoff.record('put', err);
      logCacheError('[hybrid-cache] Failed to write KV entry:', err);
    } finally {
      if (this.putLease?.token === lease) this.putLease = undefined;
    }
  }

  async delete(key: string): Promise<void> {
    if (!this.backoff.allows('delete')) return;
    try {
      const { kv } = this.binding();
      await kv?.delete(this.key(key, 'cache'));
    } catch (error) {
      this.backoff.record('delete', error);
    }
  }
}

const hybridKvStaticIncrementalCache = new HybridKvStaticIncrementalCache();

export default hybridKvStaticIncrementalCache;
