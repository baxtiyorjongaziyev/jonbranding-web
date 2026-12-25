import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/amocrm-token', () => ({
  getValidAccessToken: vi.fn().mockResolvedValue('access-token'),
  forceRefresh: vi.fn(),
}));

vi.mock('@/lib/firebase-admin', () => ({
  getDb: vi.fn(),
}));

import { validPdfKey } from '@/lib/pdf-access';
import { POST } from './route';

function apiResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe('POST /api/submit-form', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      AMOCRM_SUBDOMAIN: 'example',
      TELEGRAM_BOT_TOKEN: 'bot-token',
      TELEGRAM_CHAT_ID: '-100123',
      TELEGRAM_MESSAGE_THREAD_ID: '42',
    };
    delete process.env.META_API_ACCESS_TOKEN;
    delete process.env.GA_API_SECRET;
    delete process.env.N8N_WEBHOOK_URL;
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('starts Telegram and AmoCRM delivery in parallel', async () => {
    let resolveTelegram!: (response: Response) => void;
    const telegramResponse = new Promise<Response>((resolve) => {
      resolveTelegram = resolve;
    });

    const fetchMock = vi.fn((input: string | URL | Request, _init?: RequestInit) => {
      const url = String(input);
      if (url.startsWith('https://api.telegram.org/')) return telegramResponse;
      if (url.endsWith('/api/v4/leads/complex')) {
        return Promise.resolve(apiResponse([{ id: 101, contact_id: 202, merged: false }]));
      }
      if (url.endsWith('/api/v4/leads/101/notes')) {
        return Promise.resolve(apiResponse({ ok: true }));
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const responsePromise = POST(new Request('http://localhost/api/submit-form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Sardor',
        phone: '90 123 45 67',
        telegram: '@Sardor',
        source: 'at_modal',
        lang: 'ru',
      }),
    }));

    await vi.waitFor(() => {
      expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/api/v4/leads/complex'))).toBe(true);
    });

    resolveTelegram(apiResponse({ ok: true }));
    const response = await responsePromise;
    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.integrations).toMatchObject({ telegram: true, amoCrm: true });

    const telegramCall = fetchMock.mock.calls.find(([url]) => String(url).startsWith('https://api.telegram.org/'));
    const telegramPayload = JSON.parse(String(telegramCall?.[1]?.body));
    expect(telegramPayload).toMatchObject({ chat_id: '-100123', message_thread_id: 42 });

    const amoCall = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/api/v4/leads/complex'));
    const amoPayload = JSON.parse(String(amoCall?.[1]?.body));
    expect(amoPayload[0]._embedded.contacts[0].custom_fields_values[0]).toEqual({
      field_code: 'PHONE',
      values: [{ value: '+998901234567', enum_code: 'MOB' }],
    });
  });

  // Chek-list PDF'i faqat telefon raqamini qoldirgan odamga ochiladi (src/lib/pdf-access.ts).
  it.each([
    ['a phone in the checklist form', { phone: '90 123 45 67', offerType: 'lead_magnet' }, true],
    ['only Telegram in the checklist form', { telegram: '@Sardor_uz', offerType: 'lead_magnet' }, false],
    ['a phone in another form', { phone: '90 123 45 67' }, false],
  ])('gives the PDF key for %s: %#', async (_label, contact, expected) => {
    process.env.OISHA_SECRET_KEY = 'synthetic-unit-test-key';
    vi.stubGlobal('fetch', vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.endsWith('/api/v4/leads/complex')) return apiResponse([{ id: 101, contact_id: 202, merged: false }]);
      return apiResponse({ ok: true });
    }));
    const response = await POST(new Request('http://localhost/api/submit-form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'user-agent': `pdf-key-test ${_label}` },
      body: JSON.stringify({ fullName: 'Sardor', source: 'magnet_patent_check', lang: 'uz', ...contact }),
    }));
    expect(response.status).toBe(200);
    const { pdfKey = '' } = await response.json();
    expect(await validPdfKey(pdfKey, 'synthetic-unit-test-key')).toBe(expected);
    expect(await validPdfKey(pdfKey, 'another-key')).toBe(false);
  });

  // K-2: reklama manbasi amoCRM'gacha yetib borsin — haftalik "manba → lid → sotuv" jadvali shunga tayanadi.
  it('records where the visitor came from in the AmoCRM note and Telegram alert', async () => {
    const fetchMock = vi.fn<(input: string | URL | Request, init?: RequestInit) => Promise<Response>>((input) => {
      const url = String(input);
      if (url.startsWith('https://api.telegram.org/')) return Promise.resolve(apiResponse({ ok: true }));
      if (url.endsWith('/api/v4/leads/complex')) {
        return Promise.resolve(apiResponse([{ id: 101, contact_id: 202, merged: false }]));
      }
      if (url.endsWith('/api/v4/leads/101/notes')) return Promise.resolve(apiResponse({ ok: true }));
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    // Boshqa brauzer belgisi bilan: fayldagi boshqa testlar bilan 5/min cheklovini bo'lishmasin.

    const response = await POST(new Request('http://localhost/api/submit-form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'user-agent': 'attribution-test' },
      body: JSON.stringify({
        fullName: 'Sardor',
        phone: '90 123 45 67',
        source: 'narxlar_modal',
        utmSource: 'google',
        utmMedium: 'cpc',
        utmCampaign: 'logo',
        referrer: 'https://www.google.com',
        landingPage: '/narxlar',
      }),
    }));
    expect(response.status).toBe(200);

    await vi.waitFor(() => {
      expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/api/v4/leads/101/notes'))).toBe(true);
    });
    const noteCall = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/api/v4/leads/101/notes'));
    const noteText = String(JSON.parse(String(noteCall?.[1]?.body))[0].params.text);
    expect(noteText).toContain('UTM source: google');
    expect(noteText).toContain('UTM campaign: logo');
    expect(noteText).toContain('Referrer: https://www.google.com');
    expect(noteText).toContain('Kirish sahifasi: /narxlar');

    const telegramCall = fetchMock.mock.calls.find(([url]) => String(url).startsWith('https://api.telegram.org/'));
    const telegramText = String(JSON.parse(String(telegramCall?.[1]?.body)).text);
    expect(telegramText).toContain('google / cpc / logo');
    expect(telegramText).toContain('Kirish sahifasi:</b> /narxlar');
  });

  it('creates a referral when promoCode matches an affiliate', async () => {
    const storeMock = await import('@/lib/affiliate/store');
    vi.spyOn(storeMock, 'findAffiliateByPromoCode').mockResolvedValue({
      id: 'aff-1',
      promoCode: 'SHERBEK',
      fullName: 'Sherbek',
      phone: '+998900000000',
      telegramUsername: null,
      accessToken: 't',
      createdAt: '2026-09-04T00:00:00Z',
    });
    const createReferralSpy = vi.spyOn(storeMock, 'createReferral').mockResolvedValue({
      id: 'ref-1',
      affiliateId: 'aff-1',
      amocrmLeadId: 101,
      leadName: 'Sardor',
      leadPhone: '+998901234567',
      serviceHint: 'logo',
      status: 'new',
      createdAt: '2026-09-04T00:00:00Z',
      wonAt: null,
    });

    const fetchMock = vi.fn((input: string | URL | Request) => {
      const url = String(input);
      if (url.startsWith('https://api.telegram.org/')) return Promise.resolve(apiResponse({ ok: true }));
      if (url.endsWith('/api/v4/leads/complex')) {
        return Promise.resolve(apiResponse([{ id: 101, contact_id: 202, merged: false }]));
      }
      if (url.endsWith('/api/v4/leads/101/notes')) {
        return Promise.resolve(apiResponse({ ok: true }));
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const response = await POST(new Request('http://localhost/api/submit-form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Sardor',
        phone: '90 123 45 67',
        promoCode: 'sherbek',
        packageSummary: 'Logo VIP',
        source: 'brand_audit_offer',
        lang: 'uz',
      }),
    }));

    expect(response.status).toBe(200);
    expect(createReferralSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        affiliateId: 'aff-1',
        amocrmLeadId: 101,
        leadName: 'Sardor',
        leadPhone: '+998901234567',
        serviceHint: 'logo',
      }),
    );
  });

  it('prefers stable serviceKeys over localized packageSummary text for attribution', async () => {
    const storeMock = await import('@/lib/affiliate/store');
    vi.spyOn(storeMock, 'findAffiliateByPromoCode').mockResolvedValue({
      id: 'aff-1',
      promoCode: 'SHERBEK',
      fullName: 'Sherbek',
      phone: '+998900000000',
      telegramUsername: null,
      accessToken: 't',
      createdAt: '2026-09-04T00:00:00Z',
    });
    const createReferralSpy = vi.spyOn(storeMock, 'createReferral').mockResolvedValue({
      id: 'ref-1',
      affiliateId: 'aff-1',
      amocrmLeadId: 101,
      leadName: 'Sardor',
      leadPhone: '+998901234567',
      serviceHint: 'packaging',
      status: 'new',
      createdAt: '2026-09-04T00:00:00Z',
      wonAt: null,
    });

    const fetchMock = vi.fn((input: string | URL | Request) => {
      const url = String(input);
      if (url.startsWith('https://api.telegram.org/')) return Promise.resolve(apiResponse({ ok: true }));
      if (url.endsWith('/api/v4/leads/complex')) {
        return Promise.resolve(apiResponse([{ id: 101, contact_id: 202, merged: false }]));
      }
      if (url.endsWith('/api/v4/leads/101/notes')) {
        return Promise.resolve(apiResponse({ ok: true }));
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const response = await POST(new Request('http://localhost/api/submit-form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Sardor',
        phone: '90 123 45 67',
        promoCode: 'sherbek',
        // Localized text that would NOT tokenize to a known service on its own.
        packageSummary: 'Қадоқ дизайни',
        // Stable calculator IDs — must win over packageSummary.
        serviceKeys: ['packaging'],
        source: 'brand_audit_offer',
        lang: 'uz',
      }),
    }));

    expect(response.status).toBe(200);
    expect(createReferralSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        serviceHint: 'packaging',
      }),
    );
  });

  it('does not create a referral when no promo code is given', async () => {
    const storeMock = await import('@/lib/affiliate/store');
    const findAffiliateSpy = vi.spyOn(storeMock, 'findAffiliateByPromoCode');

    const fetchMock = vi.fn((input: string | URL | Request) => {
      const url = String(input);
      if (url.startsWith('https://api.telegram.org/')) return Promise.resolve(apiResponse({ ok: true }));
      if (url.endsWith('/api/v4/leads/complex')) {
        return Promise.resolve(apiResponse([{ id: 101, contact_id: 202, merged: false }]));
      }
      if (url.endsWith('/api/v4/leads/101/notes')) {
        return Promise.resolve(apiResponse({ ok: true }));
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const response = await POST(new Request('http://localhost/api/submit-form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Sardor',
        phone: '90 123 45 67',
        source: 'at_modal',
        lang: 'uz',
      }),
    }));

    expect(response.status).toBe(200);
    expect(findAffiliateSpy).not.toHaveBeenCalled();
  });

  it('never fails the lead when the affiliate store throws', async () => {
    const storeMock = await import('@/lib/affiliate/store');
    vi.spyOn(storeMock, 'findAffiliateByPromoCode').mockRejectedValue(new Error('db down'));

    const fetchMock = vi.fn((input: string | URL | Request) => {
      const url = String(input);
      if (url.startsWith('https://api.telegram.org/')) return Promise.resolve(apiResponse({ ok: true }));
      if (url.endsWith('/api/v4/leads/complex')) {
        return Promise.resolve(apiResponse([{ id: 101, contact_id: 202, merged: false }]));
      }
      if (url.endsWith('/api/v4/leads/101/notes')) {
        return Promise.resolve(apiResponse({ ok: true }));
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const response = await POST(new Request('http://localhost/api/submit-form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Sardor',
        phone: '90 123 45 67',
        promoCode: 'sherbek',
        source: 'at_modal',
        lang: 'uz',
      }),
    }));

    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.ok).toBe(true);
  });
});
