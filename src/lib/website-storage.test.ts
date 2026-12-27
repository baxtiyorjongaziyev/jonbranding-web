// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isWebsiteStorageConfigured, websiteStorage } from './website-storage';

const { requestHeaders, legacyDb } = vi.hoisted(() => ({
  requestHeaders: vi.fn(),
  legacyDb: vi.fn(),
}));
vi.mock('@/lib/firebase-admin', () => ({ getDb: legacyDb }));
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }));
vi.mock('next/headers', () => ({ headers: requestHeaders }));

describe('website storage with synthetic responses', () => {
  const transport = vi.fn();

  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL', undefined);
    vi.stubEnv('VERCEL_ENV', undefined);
    vi.stubEnv('TRUSTED_PROXY', 'cloudflare');
    vi.stubEnv('OISHA_API_URL', 'https://oisha.jonbranding.uz/api/chat');
    vi.stubEnv('OISHA_WEBSITE_STORAGE_KEY', 'synthetic-storage-test');
    requestHeaders.mockResolvedValue(new Headers({ host: 'www.jonbranding.uz' }));
    transport.mockResolvedValue(Response.json({ rows: [{ ok: 1 }], rowsAffected: 0 }));
    vi.stubGlobal('fetch', transport);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it('publishes only availability from the storage health check', async () => {
    const { GET } = await import('@/app/api/health/storage/route');
    transport.mockResolvedValueOnce(Response.json({ rows: [{ ok: 1, pending: 4 }], rowsAffected: 0 }));
    const good = await GET();
    expect(good.status).toBe(200);
    expect(await good.json()).toEqual({ ok: true });
    transport.mockRejectedValueOnce(new Error('synthetic-server-detail'));
    const bad = await GET();
    expect(bad.status).toBe(503);
    expect(await bad.json()).toEqual({ ok: false });
  });

  it('uses the fixed origin and operation, never caller SQL or a configurable destination', async () => {
    const result = await websiteStorage('payout.list', ['unpaid']);
    expect(result.rows).toEqual([{ ok: 1 }]);
    expect(transport).toHaveBeenCalledWith('https://oisha.jonbranding.uz/api/website/storage', {
      method: 'POST', redirect: 'manual', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer synthetic-storage-test' },
      body: JSON.stringify({ action: 'payout.list', args: ['unpaid'] }),
      signal: expect.any(AbortSignal),
    });
  });

  it('never follows redirects or retries a write at another host', async () => {
    transport.mockResolvedValueOnce(new Response(null, {
      status: 307, headers: { Location: 'https://synthetic.invalid/redirect' },
    }));
    await expect(websiteStorage('referral.lost', ['synthetic'])).rejects.toThrow();
    expect(transport).toHaveBeenCalledTimes(1);
    expect(transport.mock.calls[0][1].redirect).toBe('manual');
  });

  it('does not use the chat or lead credential for storage', async () => {
    vi.stubEnv('OISHA_WEBSITE_STORAGE_KEY', undefined);
    vi.stubEnv('OISHA_SECRET_KEY', 'synthetic-chat');
    vi.stubEnv('OISHA_WEBSITE_LEAD_SECRET', 'synthetic-lead');
    expect(isWebsiteStorageConfigured()).toBe(false);
    await expect(websiteStorage('health.ping')).rejects.toThrow('unavailable');
    expect(transport).not.toHaveBeenCalled();
  });

  it.each([
    ['VERCEL_ENV', 'production'],
    ['VERCEL_ENV', 'preview'],
    ['VERCEL_ENV', 'development'],
    ['NODE_ENV', 'development'],
    ['NODE_ENV', 'test'],
    ['OISHA_WEBSITE_STORAGE_KEY', ' '],
    ['OISHA_API_URL', 'https://oisha.jonbranding.uz.invalid/'],
    ['OISHA_API_URL', 'invalid'],
    ['TRUSTED_PROXY', ''],
  ])('does not connect for %s = %s', async (name, value) => {
    vi.stubEnv(name, value);
    expect(isWebsiteStorageConfigured()).toBe(false);
    await expect(websiteStorage('health.ping')).rejects.toThrow('unavailable');
    expect(transport).not.toHaveBeenCalled();
  });

  it.each(['localhost:9002', 'preview-jonbranding-web.baxtiyorjongaziyev.workers.dev'])(
    'does not connect from %s even with production bindings', async host => {
      requestHeaders.mockResolvedValue(new Headers({ host }));
      await expect(websiteStorage('health.ping')).rejects.toThrow();
      expect(transport).not.toHaveBeenCalled();
    },
  );

  it('rejects arbitrary operations and wrong argument counts before dispatch', async () => {
    // @ts-expect-error Synthetic invalid operation for the runtime guard.
    await expect(websiteStorage('SELECT 1')).rejects.toThrow('Invalid');
    await expect(websiteStorage('failed.pending')).rejects.toThrow('Invalid');
    expect(transport).not.toHaveBeenCalled();
  });

  it('does not retry a write or expose failed request details', async () => {
    transport.mockRejectedValueOnce(new Error('synthetic private request'));
    await expect(websiteStorage('payout.markPaid', ['synthetic time', 'id']))
      .rejects.toThrow(/^Website storage request failed$/);
    expect(transport).toHaveBeenCalledTimes(1);
  });

  it('does not duplicate an uncertain write into the legacy lead queue', async () => {
    const { queueFailedAmoCrmLead } = await import('./services/lead-queue-service');
    vi.stubEnv('FIREBASE_SERVICE_ACCOUNT_JSON', 'synthetic');
    transport.mockRejectedValueOnce(new Error('synthetic lost acknowledgement'));
    const data = { eventId: 'synthetic-only' } as Parameters<typeof queueFailedAmoCrmLead>[0];
    expect(await queueFailedAmoCrmLead(data, new Error('synthetic'))).toBe(false);
    expect(transport).toHaveBeenCalledTimes(1);
    expect(JSON.parse(transport.mock.calls[0][1].body).action).toBe('failed.enqueue');
    expect(legacyDb).not.toHaveBeenCalled();
  });

  it('rejects a payout insert without a confirmed row', async () => {
    await expect(websiteStorage('payout.create', ['id', 'ref', 'affiliate', 'service', 1, 'time']))
      .rejects.toThrow('request failed');
  });

  it.each([
    Response.json({ rows: [null], rowsAffected: 0 }),
    Response.json({ rows: [] }),
    Response.json({ message: 'private' }, { status: 503 }),
  ])('rejects invalid or unsuccessful upstream responses', async response => {
    transport.mockResolvedValueOnce(response);
    await expect(websiteStorage('health.ping')).rejects.toThrow(/^Website storage request failed$/);
  });
});
