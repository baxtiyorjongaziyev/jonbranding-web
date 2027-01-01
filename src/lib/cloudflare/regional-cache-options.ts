// Tags remain authoritative even on a warm regional hit (PR #611).
// Lazy store refresh would otherwise issue a KV GET for every regional hit.
export const regionalCacheOptions = {
  mode: 'long-lived',
  defaultLongLivedTtlSec: 3600,
  shouldLazilyUpdateOnCacheHit: false,
  bypassTagCacheOnCacheHit: false,
} as const;
