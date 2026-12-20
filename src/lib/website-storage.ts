import 'server-only';
import { headers } from 'next/headers';

const ORIGIN = 'https://oisha.jonbranding.uz';
const PRODUCTION_HOSTS = new Set([
  'jonbranding.uz', 'www.jonbranding.uz', 'patent.jonbranding.uz',
  'jonbranding-web.baxtiyorjongaziyev.workers.dev',
]);

const operations = {
  'health.ping': 0,
  'rate.hit': 5,
  'oauth.websiteRead': 0, 'oauth.websiteWrite': 6,
  'oauth.instagramRead': 0, 'oauth.instagramWrite': 4,
  'failed.enqueue': 8, 'failed.pending': 1, 'failed.sent': 4, 'failed.retry': 4,
  'affiliate.byPromo': 1, 'affiliate.byToken': 1, 'affiliate.byPhone': 1,
  'affiliate.promoExists': 1, 'affiliate.create': 7,
  'referral.create': 7, 'referral.byLead': 1, 'referral.won': 2,
  'referral.lost': 1, 'referral.byAffiliate': 1,
  'payout.byReferral': 1, 'payout.create': 6, 'payout.byAffiliate': 1,
  'payout.list': 1, 'payout.markPaid': 2,
  'admin.affiliates': 0, 'admin.referrals': 0, 'admin.payouts': 0,
} as const;

type Operation = keyof typeof operations;
type Value = string | number | null;
type Result = { rows: Record<string, unknown>[]; rowsAffected: number };

export function isWebsiteStorageConfigured(): boolean {
  if (process.env.NODE_ENV !== 'production' || !process.env.OISHA_SECRET_KEY?.trim()) return false;
  if (process.env.VERCEL_ENV || process.env.VERCEL) return process.env.VERCEL_ENV === 'production';
  if (process.env.TRUSTED_PROXY !== 'cloudflare') return false;
  try {
    return new URL(process.env.OISHA_API_URL?.trim() ?? '').origin === ORIGIN;
  } catch {
    return false;
  }
}

function isResult(data: unknown): data is Result {
  if (!data || typeof data !== 'object') return false;
  const result = data as Partial<Result>;
  return Array.isArray(result.rows)
    && result.rows.every(row => row !== null && typeof row === 'object' && !Array.isArray(row))
    && Number.isSafeInteger(result.rowsAffected) && Number(result.rowsAffected) >= 0;
}

/** Host schema and SQL belong to Oisha. Never retry an ambiguous write here. */
export async function websiteStorage(action: Operation, args: Value[] = []): Promise<Result> {
  if (!isWebsiteStorageConfigured()) throw new Error('Website storage unavailable');
  if (!Object.hasOwn(operations, action) || args.length !== operations[action]) {
    throw new Error('Invalid website storage operation');
  }

  try {
    // Also reject preview Worker URLs and local wrangler sessions with production-like bindings.
    if (!process.env.VERCEL_ENV && !PRODUCTION_HOSTS.has((await headers()).get('host') ?? '')) {
      throw new Error('Unexpected request host');
    }
    const response = await fetch(ORIGIN + '/api/website/storage', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + process.env.OISHA_SECRET_KEY?.trim(),
      },
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(6000),
      body: JSON.stringify({ action, args }),
    });
    if (response.ok) {
      const result: unknown = await response.json();
      if (isResult(result)) {
        if (action.endsWith('.create') && result.rowsAffected !== 1) {
          throw new Error('Missing insert acknowledgement');
        }
        return result;
      }
    }
  } catch {
    // Provider errors and network exceptions may include private request details.
  }
  throw new Error('Website storage request failed');
}
