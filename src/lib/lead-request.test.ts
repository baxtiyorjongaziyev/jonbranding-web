import { webcrypto } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { attachIntakeSession } from './intake-session';
import { postLead } from './lead-request';
import { guardWebsiteRequest, type WebsiteGuardEnv } from './website-edge-guard';

const origin = 'https://jonbranding.uz';
const limiter = { limit: async () => ({ success: true }) };
const env = {
  OISHA_SECRET_KEY: 'synthetic-unit-test-key', JB_API_LIMIT: limiter, JB_FORM_LIMIT: limiter, JB_CONTACT_LIMIT: limiter,
  JB_LOGIN_LIMIT: limiter, JB_PAGE_LIMIT: limiter,
} as WebsiteGuardEnv;
const lead = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fullName: 'Sardor', phone: '+998901234567', eventId: 'lead_1' }) };

/** Brauzer: cookie saqlaydi, so'rovni haqiqiy qo'riqchidan o'tkazadi. */
function browser(ip: string) {
  const state = { ip, cookie: '', accepted: [] as string[] };
  const client = () => ({ 'cf-connecting-ip': state.ip, 'user-agent': 'Mozilla/5.0 Mobile' });
  const openPage = async () => {
    const page = await attachIntakeSession(
      new Request(`${origin}/xizmatlar/neyming`, { headers: { ...client(), cookie: state.cookie } }),
      new Response('<html></html>', { headers: { 'content-type': 'text/html' } }), env, Date.now(),
    );
    state.cookie = page.headers.get('set-cookie')?.split(';')[0] ?? state.cookie;
    return page;
  };
  const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
    if (init.method !== 'POST') return openPage();
    const checked = await guardWebsiteRequest(new Request(`${origin}${url}`, {
      ...init, headers: { ...(init.headers as Record<string, string>), ...client(), origin, cookie: state.cookie },
    }), env);
    if (checked instanceof Response) return checked;
    state.accepted.push(await checked.text());
    return Response.json({ ok: true });
  });
  return { state, openPage, fetchMock };
}

beforeEach(() => {
  vi.stubGlobal('crypto', webcrypto);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  vi.setSystemTime(Date.UTC(2026, 11, 29, 9));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('postLead', () => {
  it.each([
    ['the visitor switched from Wi-Fi to mobile data', { ip: '203.0.113.5', hours: 0 }],
    ['the page stayed open for seven hours', { ip: '192.0.2.10', hours: 7 }],
  ])('delivers the lead once when %s', async (_case, { ip, hours }) => {
    const { state, openPage, fetchMock } = browser('192.0.2.10');
    vi.stubGlobal('fetch', fetchMock);
    await openPage();
    vi.setSystemTime(Date.now() + hours * 3_600_000 + 5_000);
    state.ip = ip;

    let done = false;
    const sent = postLead('/api/submit-form', lead).finally(() => { done = true; });
    while (!done) await vi.advanceTimersByTimeAsync(50);

    expect((await sent).status).toBe(200);
    expect(state.accepted).toEqual([lead.body]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('sends an ordinary lead once, without extra requests', async () => {
    const { state, openPage, fetchMock } = browser('192.0.2.10');
    vi.stubGlobal('fetch', fetchMock);
    await openPage();
    vi.setSystemTime(Date.now() + 5_000);
    expect((await postLead('/api/submit-form', lead)).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(state.accepted).toHaveLength(1);
  });

  it.each([[403, 'origin_rejected'], [429, 'rate_limited'], [503, 'lead_not_saved']])('does not repeat a lead refused with %i %s', async (status, error) => {
    const fetchMock = vi.fn(async () => Response.json({ ok: false, error }, { status }));
    vi.stubGlobal('fetch', fetchMock);
    const response = await postLead('/api/submit-form', lead);
    expect(response.status).toBe(status);
    expect(await response.json()).toMatchObject({ error });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns the refusal when the page cannot be reached for a new session', async () => {
    const fetchMock = vi.fn(async (_url: string, init: RequestInit = {}) => {
      if (init.method !== 'POST') throw new TypeError('offline');
      return Response.json({ ok: false, error: 'reload_required' }, { status: 403 });
    });
    vi.stubGlobal('fetch', fetchMock);
    expect((await postLead('/api/submit-form', lead)).status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
