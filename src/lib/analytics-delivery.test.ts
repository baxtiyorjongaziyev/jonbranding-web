import { describe, expect, it, vi } from 'vitest';
import { cleanMetaSourceUrl, runAnalyticsDeliveries } from './analytics-delivery';

const lead = {
  eventId: 'lead_test_1',
  analyticsConsent: true,
  fullName: 'Test Lead',
  phone: '+998901234567',
  totalPrice: 127000,
  source: 'website_contact_form',
  pageLocation: 'https://jonbranding.uz/uz',
};

describe('analytics delivery monitoring', () => {
  it.each([false, undefined, 'true'])('skips GA4 without explicit consent (%s) and keeps lead delivery', async (analyticsConsent) => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    const webhook = 'https://example.invalid/lead';
    const report = await runAnalyticsDeliveries({ ...lead, analyticsConsent }, {
      env: { GA_API_SECRET: 'synthetic', N8N_WEBHOOK_URL: webhook }, fetcher,
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0][0]).toBe(webhook);
    expect(report.channels.ga4).toMatchObject({ state: 'skipped', reason: 'consent_required' });
    expect(report.channels.n8n.state).toBe('delivered');
    expect(report.ok).toBe(true);
  });

  it('uses the measurement destination for consented server-side GA4 leads', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    const report = await runAnalyticsDeliveries(lead, { env: { GA_API_SECRET: 'synthetic' }, fetcher });
    expect(report.channels.ga4.state).toBe('delivered');
    expect(new URL(fetcher.mock.calls[0][0]).searchParams.get('measurement_id')).toBe('G-BTSGJQLMMV');
  });

  it('direct CAPI uses a supported Graph API version and preserves the exact event ID', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('{"events_received":1}'));
    await runAnalyticsDeliveries(lead, {env:{META_CAPI_ACCESS_TOKEN:'synthetic'}, fetcher});
    expect(String(fetcher.mock.calls[0][0])).toContain('/v25.0/');
    expect(JSON.parse(fetcher.mock.calls[0][1].body).data[0]).toMatchObject({event_name:'Lead',event_id:lead.eventId});
  });

  it('direct Meta CAPI does not send when consent is absent or false', async () => {
    for (const analyticsConsent of [undefined, false]) {
      const fetcher = vi.fn().mockResolvedValue(new Response('{"events_received":1}'));
      const report = await runAnalyticsDeliveries({ ...lead, analyticsConsent }, {
        env: { META_CAPI_ACCESS_TOKEN: 'synthetic' }, fetcher,
      });
      expect(fetcher).not.toHaveBeenCalled();
      expect(report.channels.meta).toMatchObject({state:'skipped',reason:'consent_required'});
    }
  });

  it('rejects a missing event ID rather than silently sending an undeduplicatable Lead', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('{"events_received":1}'));
    const report = await runAnalyticsDeliveries({ ...lead, eventId: '' }, {
      env: { META_CAPI_ACCESS_TOKEN: 'synthetic' }, fetcher,
    });
    expect(fetcher).not.toHaveBeenCalled();
    expect(report.channels.meta.reason).toBe('missing_event_id');
  });

  it('does not report a direct CAPI 200 with zero accepted events as delivered', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('{"events_received":0}'));
    const report = await runAnalyticsDeliveries(lead, {
      env: { META_CAPI_ACCESS_TOKEN: 'synthetic' }, fetcher,
    });
    expect(report.channels.meta).toMatchObject({state:'failed',reason:'meta_acceptance_unconfirmed'});
  });

  it('returns the real delivered, failed and skipped state for every channel', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response('{"events_received":1}', { status: 200 }))
      .mockResolvedValueOnce(new Response('', { status: 500 }));

    const report = await runAnalyticsDeliveries(lead, {
      fetcher: fetcher as typeof fetch,
      env: {
        META_API_ACCESS_TOKEN: 'meta-secret',
        GA_API_SECRET: 'ga-secret',
        NEXT_PUBLIC_GA_ID: 'G-TEST',
      },
    });

    expect(report.channels.meta).toMatchObject({ state: 'delivered', statusCode: 200 });
    expect(report.channels.ga4).toMatchObject({ state: 'failed', statusCode: 500 });
    expect(report.channels.n8n).toMatchObject({ state: 'skipped', reason: 'not_configured' });
    expect(report.ok).toBe(false);
    expect(report.summary).toEqual({ delivered: 1, failed: 1, skipped: 1 });
  });

  it('surfaces the Meta Graph API error body without leaking the token', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({
      error: {
        message: 'Error validating access token: Session has expired. access_token=meta-secret {"access_token":"meta-secret"}',
        type: 'OAuthException',
        code: 190,
        error_subcode: 463,
      },
    }), { status: 400 }));

    const report = await runAnalyticsDeliveries(lead, {
      fetcher: fetcher as typeof fetch,
      env: { META_CAPI_ACCESS_TOKEN: 'meta-secret' },
    });

    expect(report.channels.meta.state).toBe('failed');
    expect(report.channels.meta.reason).toContain('OAuthException code=190 subcode=463');
    expect(report.channels.meta.reason).not.toContain('meta-secret');
  });

  it('sends a clean Meta payload: numeric value, no empty arrays, valid fbc only', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('{"events_received":1}', { status: 200 }));

    await runAnalyticsDeliveries(
      { ...lead, fullName: '', fbp: 'fb.1.1791182326681.123456789', fbc: 'garbage', pageLocation: '' },
      { fetcher: fetcher as typeof fetch, env: { META_CAPI_ACCESS_TOKEN: 't', META_TEST_EVENT_CODE: 'TEST1' } },
    );

    const body = JSON.parse(fetcher.mock.calls[0][1].body);
    const event = body.data[0];
    expect(body.test_event_code).toBe('TEST1');
    expect(event.custom_data.value).toBe(10);
    expect(event.user_data.fn).toBeUndefined();
    expect(event.user_data.ph).toHaveLength(1);
    expect(event.user_data.fbp).toBe('fb.1.1791182326681.123456789');
    expect(event.user_data.fbc).toBeUndefined();
    expect(event.event_source_url).toBeUndefined();
  });

  it('does not claim success when every analytics channel is unconfigured', async () => {
    const report = await runAnalyticsDeliveries(lead, {
      fetcher: vi.fn() as unknown as typeof fetch,
      env: {},
    });

    expect(report.ok).toBe(false);
    expect(report.summary).toEqual({ delivered: 0, failed: 0, skipped: 3 });
  });

  it('normalizes preview and dev hostnames to canonical domain for event_source_url', () => {
    expect(cleanMetaSourceUrl('https://studio--jonbranding-85662071-ea38e.us-central1.hosted.app/uz/diagnostika?foo=bar#hash'))
      .toBe('https://www.jonbranding.uz/uz/diagnostika');
    expect(cleanMetaSourceUrl('https://ais-dev-rjtvb6tnjee4j2fn4oefp6-832749046619.asia-southeast1.run.app/'))
      .toBe('https://www.jonbranding.uz/');
    expect(cleanMetaSourceUrl('https://jonbranding.uz/uz/narxlar?utm_source=fb'))
      .toBe('https://jonbranding.uz/uz/narxlar');
    expect(cleanMetaSourceUrl('')).toBeUndefined();
    expect(cleanMetaSourceUrl('invalid-url')).toBeUndefined();
  });
});
