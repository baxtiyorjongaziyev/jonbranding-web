import { afterEach, expect, it, vi } from 'vitest';

const createAmoCrmLead = vi.fn();
vi.mock('@/lib/integrations/amocrm-lead', () => ({ createAmoCrmLead: (...args: unknown[]) => createAmoCrmLead(...args) }));
vi.mock('@/lib/amocrm-token', () => ({ getValidAccessToken: vi.fn(), forceRefresh: vi.fn() }));
vi.mock('@/lib/rate-limit', () => ({ getClientIp: () => '127.0.0.1', rateLimit: async () => true }));
vi.mock('@/lib/lead-guard', () => ({ guardLeadRequest: async () => ({ action: 'allow' }) }));

import { POST } from './route';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  createAmoCrmLead.mockReset();
});

const submit = (contact: string) => POST(new Request('https://www.jonbranding.uz/api/diagnostics', {
  method: 'POST',
  body: JSON.stringify({ fullName: 'TEST', contact, consent: true, answers: ['B', 'A', 'B', 'C', 'A', 'C', 'C', 'B'], source: 'free_diagnostics' }),
}));

it('sends a phone lead with its answers to CRM through Oisha, like every other form', async () => {
  vi.stubEnv('OISHA_WEBSITE_LEAD_SECRET', 'fixture');
  vi.stubEnv('TELEGRAM_BOT_TOKEN', '');
  const fetchMock = vi.fn().mockResolvedValue(Response.json({ status: 'success', lead_id: 42 }));
  vi.stubGlobal('fetch', fetchMock);

  const body = await (await submit('+998901234567')).json();

  expect(body.delivery.amoCrm).toBe(true);
  expect(fetchMock).toHaveBeenCalledOnce();
  expect(String(fetchMock.mock.calls[0][0])).toBe('https://oisha.jonbranding.uz/api/leads');
  const order = JSON.parse(fetchMock.mock.calls[0][1].body);
  expect(order).toMatchObject({ name: 'TEST', phone: '+998901234567' });
  expect(order.note).toContain('Brend diagnostikasi');
  expect(order.note).toContain('Manba: free_diagnostics');
  expect(createAmoCrmLead).not.toHaveBeenCalled();
});

it('falls back to the direct amoCRM writer when Oisha is not configured', async () => {
  vi.stubEnv('OISHA_WEBSITE_LEAD_SECRET', '');
  vi.stubEnv('TELEGRAM_BOT_TOKEN', '');
  vi.stubGlobal('fetch', vi.fn());
  createAmoCrmLead.mockResolvedValue({ ok: true, leadId: 7 });

  const body = await (await submit('90 123 45 67')).json();

  expect(createAmoCrmLead).toHaveBeenCalledOnce();
  expect(createAmoCrmLead.mock.calls[0][0]).toMatchObject({ phone: '+998901234567' });
  expect(body.delivery.amoCrm).toBe(true);
});

it('refuses a Telegram username instead of a phone and sends nothing', async () => {
  vi.stubEnv('OISHA_WEBSITE_LEAD_SECRET', 'fixture');
  vi.stubEnv('TELEGRAM_BOT_TOKEN', 'fixture');
  vi.stubEnv('TELEGRAM_CHAT_ID', '1');
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);

  expect((await submit('@test_user')).status).toBe(400);

  expect(fetchMock).not.toHaveBeenCalled();
  expect(createAmoCrmLead).not.toHaveBeenCalled();
});
