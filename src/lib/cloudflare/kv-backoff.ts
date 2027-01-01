const RETRY_DELAY_MS = 60_000;
const DAY_MS = 86_400_000;
type KvOperation = 'get' | 'put' | 'delete';

/** Per-isolate backoff, not an account-wide quota counter. */
export class KvBackoff {
  private blockedUntil = new Map<KvOperation, number>();

  allows(operation: KvOperation): boolean {
    return Date.now() >= (this.blockedUntil.get(operation) ?? 0);
  }

  record(operation: KvOperation, error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    const status = error && typeof error === 'object'
      ? (error as { status?: number; statusCode?: number })
      : {};
    if (status.status !== 429 && status.statusCode !== 429 &&
        !/\b429\b|(?:KV|rate).*limit|limit exceeded for the day/i.test(message)) return;

    const now = Date.now();
    const until = /daily|for the day|per day/i.test(message)
      ? (Math.floor(now / DAY_MS) + 1) * DAY_MS
      : now + RETRY_DELAY_MS;
    this.blockedUntil.set(operation, Math.max(until, this.blockedUntil.get(operation) ?? 0));
  }
}
