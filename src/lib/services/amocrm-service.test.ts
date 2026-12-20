import { retryWebsiteOrders } from '@/lib/website-crm';
import { afterEach, expect, it, vi } from 'vitest';
import { sendToAmoCrm } from './amocrm-service';

vi.mock('@/lib/amocrm-token', () => ({ getValidAccessToken: vi.fn(), forceRefresh: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function deliver(response: object) {
  vi.stubEnv('MOCK_AMOCRM', 'false');
  vi.stubEnv('OISHA_WEBSITE_LEAD_SECRET', 'fixture');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(response)));
  return sendToAmoCrm({
    fullName: 'TEST', phone: '+12025550186', source: 'oisha_web_order',
    packageSummary: 'TEST', eventId: 'test-order', userAgent: '', clientIp: '',
  });
}

it('forwards order details to the central CRM writer and requires a receipt', async () => {
  await expect(deliver({ status: 'success', lead_id: 42 })).resolves.toEqual({ ok: true, leadId: 42 });
  const [url, args] = vi.mocked(fetch).mock.calls[0];
  expect(String(url)).toBe('https://oisha.jonbranding.uz/api/leads');
  expect(args?.redirect).toBe('manual');
  expect(args?.body).toContain('oisha_web_order');
  expect(args?.body).toContain('test-order');
});

it('never reports success or double writes on an unconfirmed response', async () => {
  await expect(deliver({ status: 'success' })).rejects.toThrow('lead ID');
  expect(fetch).toHaveBeenCalledOnce();
});

it('retries a redirect without following it and acknowledges a verified receipt only', async () => {
  const message = { body: { name: 'TEST', phone: '+12025550186', note: 'test' }, ack: vi.fn(), retry: vi.fn() };
  const env = { OISHA_WEBSITE_LEAD_SECRET: 'fixture' };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.redirect('https://example.com'))
    .mockResolvedValueOnce(Response.json({ status: 'success', lead_id: 42 })));
  await retryWebsiteOrders({ messages: [message] }, env);
  expect(message.retry).toHaveBeenCalledOnce();
  expect(message.ack).not.toHaveBeenCalled();
  await retryWebsiteOrders({ messages: [message] }, env);
  expect(message.ack).toHaveBeenCalledOnce();
});
