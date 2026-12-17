import { afterEach, expect, it, vi } from 'vitest';
import { sendToAmoCrm } from './amocrm-service';

vi.mock('@/lib/amocrm-token', () => ({ getValidAccessToken: vi.fn(), forceRefresh: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function deliver(response: object) {
  vi.stubEnv('MOCK_AMOCRM', 'false');
  vi.stubEnv('OISHA_API_URL', 'https://oisha.example/');
  vi.stubEnv('OISHA_SECRET_KEY', 'fixture');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(response)));
  return sendToAmoCrm({
    fullName: 'TEST', phone: '+12025550186', source: 'oisha_web_order',
    packageSummary: 'TEST', eventId: 'test-order', userAgent: '', clientIp: '',
  });
}

it('forwards order details to the central CRM writer and requires a receipt', async () => {
  await expect(deliver({ status: 'success', lead_id: 42 })).resolves.toEqual({ ok: true, leadId: 42 });
  const [url, args] = vi.mocked(fetch).mock.calls[0];
  expect(String(url)).toBe('https://oisha.example/api/leads');
  expect(args?.redirect).toBe('error');
  expect(args?.body).toContain('oisha_web_order');
  expect(args?.body).toContain('test-order');
});

it('never reports success or double writes on an unconfirmed response', async () => {
  await expect(deliver({ status: 'success' })).rejects.toThrow('lead ID');
  expect(fetch).toHaveBeenCalledOnce();
});
