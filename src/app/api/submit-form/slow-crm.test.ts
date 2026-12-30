import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const waitUntil = vi.hoisted(() => vi.fn());
const sendToAmoCrm = vi.hoisted(() => vi.fn());
const runAnalyticsDeliveries = vi.hoisted(() => vi.fn());
vi.mock('@opennextjs/cloudflare', () => ({ getCloudflareContext: () => ({ env: {}, ctx: { waitUntil } }) }));
vi.mock('@/lib/services/amocrm-service', () => ({ sendToAmoCrm }));
vi.mock('@/lib/analytics-delivery', () => ({ runAnalyticsDeliveries }));
vi.mock('@/lib/services/lead-inbox', () => ({ saveLeadToInbox: vi.fn(async () => ({ saved: false })), markLeadDelivery: vi.fn() }));

import { POST } from './route';

const after = <T,>(ms: number, value: T) => new Promise<T>((resolve) => { setTimeout(() => resolve(value), ms); });
const submit = () => POST(new Request('http://localhost/api/submit-form', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ fullName: 'Sardor', phone: '90 123 45 67', offerType: 'lead_magnet', eventId: 'lead_slow' }),
}));
const realTick = () => new Promise((resolve) => { setImmediate(resolve); });
/**
 * Javob necha millisekundda kelgani (soxta vaqt bilan). Imzo va so'rov tanasi haqiqiy vaqtda tayyorlanadi,
 * shuning uchun soxta soat faqat CRM chaqirilgach yuradi, aks holda sekin mashinada u oldinga o'tib ketadi.
 */
async function timed() {
  const startedAt = Date.now();
  let took = -1;
  const pending = submit().then((response) => { took = Date.now() - startedAt; return response; });
  while (took < 0 && !sendToAmoCrm.mock.calls.length) await realTick();
  while (took < 0) { await vi.advanceTimersByTimeAsync(25); await realTick(); }
  return { response: await pending, took };
}

describe('POST /api/submit-form with a slow CRM', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    process.env = { ...originalEnv, TELEGRAM_BOT_TOKEN: 'bot-token', TELEGRAM_CHAT_ID: '-100123', OISHA_SECRET_KEY: 'synthetic-unit-test-key' };
    runAnalyticsDeliveries.mockResolvedValue({ ok: true, summary: {}, channels: {} });
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ ok: true })));
  });
  afterEach(() => {
    process.env = originalEnv;
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('answers in time and still finishes the CRM delivery', async () => {
    sendToAmoCrm.mockImplementation(() => after(12_000, { ok: false, queued: true }));
    const { response, took } = await timed();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(took).toBeLessThan(12_000);
    expect(body).toMatchObject({ ok: true, eventId: 'lead_slow', integrations: { telegram: true, amoCrm: false } });
    expect(body.pdfKey).toMatch(/^\d{13}\./);

    // Mijoz ketgach ham Worker ishni tashlab qo'ymaydi: navbat va analitika oxirigacha boradi.
    expect(waitUntil).toHaveBeenCalledTimes(1);
    expect(runAnalyticsDeliveries).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(5_000);
    await waitUntil.mock.calls[0][0];
    expect(runAnalyticsDeliveries).toHaveBeenCalledTimes(1);
  });

  it('does not make the visitor wait for slow analytics', async () => {
    sendToAmoCrm.mockResolvedValue({ ok: true, leadId: 7 });
    runAnalyticsDeliveries.mockImplementation(() => after(20_000, { ok: true, summary: {}, channels: {} }));
    const { response, took } = await timed();
    expect(took).toBeLessThan(12_000);
    expect(await response.json()).toMatchObject({ ok: true, integrations: { telegram: true, amoCrm: true } });
  });

  it('never reports success before any channel has the lead', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ ok: false }, { status: 500 })));
    sendToAmoCrm.mockImplementation(() => after(12_000, { ok: false }));
    const { response, took } = await timed();
    const body = await response.json();
    expect(took).toBeGreaterThanOrEqual(12_000);
    expect(response.status).toBe(503);
    expect(body).not.toHaveProperty('pdfKey');
  });

  it('keeps the full answer when everything is quick', async () => {
    sendToAmoCrm.mockResolvedValue({ ok: true, leadId: 7 });
    const { response, took } = await timed();
    expect(took).toBeLessThan(8_000);
    expect(await response.json()).toMatchObject({ integrations: { telegram: true, amoCrm: true, analytics: true } });
  });
});
