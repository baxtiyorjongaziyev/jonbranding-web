import { webcrypto, createHmac } from 'node:crypto';
import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { secureWebsiteResponse, strictScriptSrc } from './website-response-security';
import { verifiedWebsiteRole } from './website-admin-session';
import { guardWebsiteRequest, type WebsiteGuardEnv } from './website-edge-guard';

const site = 'https://jonbranding.uz';
const secret = 'synthetic-unit-test-admin-key';
function signed(role: 'admin' | 'team', expiry = Date.now() + 60000) {
  const value = String(expiry);
  return `${role}_session=${value}.${createHmac('sha256', secret).update(role === 'team' ? `team:${value}` : value).digest('hex')}`;
}
function env(): WebsiteGuardEnv {
  const limit = async () => ({ success: true });
  const limiter = { limit };
  return { ADMIN_SECRET: secret, SALES_TEAM_SECRET: secret, JB_API_LIMIT: limiter, JB_FORM_LIMIT: limiter, JB_CONTACT_LIMIT: limiter, JB_LOGIN_LIMIT: limiter, JB_PAGE_LIMIT: limiter };
}
beforeEach(() => vi.stubGlobal('crypto', webcrypto));
afterEach(() => vi.unstubAllGlobals());

describe('privileged website boundary', () => {
  it('accepts existing signed cookies and keeps team/admin roles separate', async () => {
    const request = (cookie: string) => new Request(site, { headers: { cookie } });
    expect(await verifiedWebsiteRole(request(signed('admin')), env())).toBe(true);
    expect(await verifiedWebsiteRole(request(signed('team')), env())).toBe(false);
    expect(await verifiedWebsiteRole(request(signed('team')), env(), 'team')).toBe(true);
    expect(await verifiedWebsiteRole(request(signed('team').replace('team_session', 'admin_session')), env())).toBe(false);
  });
  it('rejects expired, malformed, forged and excessively long-lived sessions', async () => {
    for (const cookie of [signed('admin', Date.now() - 1000), signed('admin', Date.now() + 8 * 86400000), signed('admin') + '.extra', signed('admin').replace(/.$/, 'z'), '__Host-jb-intake=not-an-admin']) {
      expect(await verifiedWebsiteRole(new Request(site, { headers: { cookie } }), env())).toBe(false);
    }
  });
  it.each(['/jamoa', '/jamoa.html', '/jamoa/'])('does not expose internal form without a team session: %s', async path => {
    const result = await guardWebsiteRequest(new Request(site + path), env()) as Response;
    expect(result.status).toBe(401);
    expect(await guardWebsiteRequest(new Request(site + path, { headers: { cookie: signed('team') } }), env())).toBeInstanceOf(Request);
  });
  it('requires admin role and same-origin for payout writes, including non-numeric IDs', async () => {
    const path = site + '/api/admin/payouts/a-test-id/mark-paid';
    const request = (cookie: string, origin = site) => new Request(path, { method: 'POST', headers: { cookie, origin } });
    expect((await guardWebsiteRequest(request(signed('team')), env()) as Response).status).toBe(401);
    expect((await guardWebsiteRequest(request(signed('admin'), 'https://evil.test'), env()) as Response).status).toBe(403);
    expect(await guardWebsiteRequest(request(signed('admin')), env())).toBeInstanceOf(Request);
  });
});

describe('outer response security', () => {
  it('preserves legitimate cookies while stripping internal cookie mirrors', async () => {
    const response = secureWebsiteResponse(new Request(site), new Response('page', { headers: { 'set-cookie': 'admin_session=synthetic; HttpOnly; Secure', 'x-middleware-set-cookie': 'admin_session=synthetic', 'x-powered-by': 'Next', 'x-nextjs-cache': 'HIT' } }));
    expect(response.headers.get('set-cookie')).toContain('HttpOnly');
    expect(response.headers.has('x-middleware-set-cookie')).toBe(false);
    expect(response.headers.has('x-powered-by')).toBe(false);
    expect(response.headers.has('x-nextjs-cache')).toBe(false);
  });
  it('retains script allowlists while blocking event handlers and base tag hijacking', () => {
    const response = secureWebsiteResponse(new Request(site), new Response('page', { headers: { 'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; base-uri 'self'" } }));
    expect(response.headers.get('content-security-policy')).toContain("script-src-attr 'none'");
    expect(response.headers.get('content-security-policy')).toContain("base-uri 'none'");
    expect(response.headers.get('content-security-policy')).toContain('https://challenges.cloudflare.com');
    expect(response.headers.get('permissions-policy')).toContain('microphone=()');
    expect(response.headers.get('permissions-policy')).toContain('geolocation=()');
  });
  it('also protects errors and original-handler throttling responses', () => {
    const response = secureWebsiteResponse(new Request(site + '/api/admin/login'), Response.json({ error: 'rate_limited' }, { status: 429 }));
    expect(response.headers.get('retry-after')).toBe('60');
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('content-security-policy')).toBe("default-src 'none'; frame-ancestors 'none'");
  });
});

describe('script nonce (Report-Only phase)', () => {
  const policy = "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'";
  const html = (init: ResponseInit = {}) => new Response('<script>1</script>', { ...init, headers: { 'content-type': 'text/html; charset=utf-8', 'content-length': '18', 'content-security-policy': policy, ...init.headers } });
  /** Minimal stand-in for the Workers HTMLRewriter: records selectors, stamps <script> tags. */
  function stubRewriter() {
    const selectors: string[] = [];
    class FakeRewriter {
      private stamp: (element: { setAttribute(name: string, value: string): void }) => void = () => {};
      on(selector: string, handlers: { element: FakeRewriter['stamp'] }) { selectors.push(selector); this.stamp = handlers.element; return this; }
      transform(response: Response) {
        let nonce = '';
        this.stamp({ setAttribute: (_name, value) => { nonce = value; } });
        const body = new ReadableStream({ async start(controller) { controller.enqueue(new TextEncoder().encode((await response.text()).replace(/<script/g, `<script nonce="${nonce}"`))); controller.close(); } });
        return new Response(body, response);
      }
    }
    vi.stubGlobal('HTMLRewriter', FakeRewriter);
    return selectors;
  }

  it('applies rate limits, session and CSP to every request even on a template hit', async () => {
    stubRewriter();
    const { wrapperSource } = createRequire(import.meta.url)('../../scripts/website-security-runtime.cjs');
    const origin = vi.fn(async () => html({ headers: {
      'cache-control': 's-maxage=60', 'x-opennext-cache': 'HIT',
    } }));
    const worker: { fetch: (req: Request, bindings: object, ctx: object) => Promise<Response> } = { fetch: origin };
    new Function('worker', wrapperSource('worker', '', 'unit-build'))(worker);
    const limit = vi.fn(async () => ({ success: true }));
    const bindings = { ...env(), OISHA_SECRET_KEY: secret, JB_PAGE_LIMIT: { limit } };
    let stored: Response | undefined;
    vi.stubGlobal('caches', { open: async () => ({
      match: async () => stored?.clone(),
      put: async (_key: Request, value: Response) => { stored = value; },
    }) });
    const visit = (cookie = '') => worker.fetch(
      new Request(site, { headers: cookie ? { cookie } : {} }), bindings, { waitUntil: vi.fn() },
    );
    const a = await visit();
    const b = await visit('cf_clearance=example; cookie_consent_accepted=false');
    expect(origin).toHaveBeenCalledOnce();
    expect(a.headers.get('server-timing')).toContain('MISS');
    expect(b.headers.get('server-timing')).toContain('HIT');
    expect(a.headers.get('server-timing')).toContain('isolate;desc="first"');
    expect(b.headers.get('server-timing')).toContain('isolate;desc="reused"');
    expect(b.headers.get('server-timing')).toMatch(/finalize;dur=\d+/);
    expect(b.headers.get('server-timing')).not.toContain('render;dur=');
    expect(b.headers.get('cache-control')).toBe('private, no-store');
    expect(b.headers.get('set-cookie')).toContain('__Host-jb-intake=');
    expect(b.headers.get('set-cookie')).not.toEqual(a.headers.get('set-cookie'));
    expect(b.headers.get('content-security-policy')).not.toEqual(a.headers.get('content-security-policy'));
    expect(await b.text()).not.toEqual(await a.text());
    expect(stored?.headers.has('set-cookie')).toBe(false);
    expect(await stored?.text()).toEqual('<script>1</script>');

    limit.mockResolvedValueOnce({ success: false });
    expect((await visit('cf_clearance=example; cookie_consent_accepted=true')).status).toBe(429);
    expect(limit).toHaveBeenCalledTimes(3);
  });

  it('drops unsafe-inline and adds nonce + strict-dynamic, keeping host fallbacks', () => {
    expect(strictScriptSrc(policy, 'abc')).toBe("script-src 'nonce-abc' 'strict-dynamic' 'self' https://challenges.cloudflare.com");
    expect(strictScriptSrc("default-src 'self'", 'abc')).toBeNull();
  });
  it('leaves responses untouched where HTMLRewriter does not exist (Node, Vercel)', async () => {
    const response = secureWebsiteResponse(new Request(site), html());
    expect(response.headers.has('content-security-policy-report-only')).toBe(false);
    expect(await response.text()).toBe('<script>1</script>');
  });
  it('stamps a fresh nonce on scripts and reports the strict policy without changing the enforced one', async () => {
    const selectors = stubRewriter();
    const first = secureWebsiteResponse(new Request(site), html());
    const second = secureWebsiteResponse(new Request(site), html());
    const reportOnly = first.headers.get('content-security-policy-report-only') || '';
    const nonce = /'nonce-([A-Za-z0-9+/=]{22,})'/.exec(reportOnly)?.[1];
    expect(nonce).toBeTruthy();
    expect(reportOnly).toContain("'strict-dynamic'");
    expect(reportOnly).not.toContain("'unsafe-inline'");
    expect(await first.text()).toBe(`<script nonce="${nonce}">1</script>`);
    expect(first.headers.get('content-security-policy')).toContain("script-src 'self' 'unsafe-inline'");
    expect(first.headers.has('content-length')).toBe(false);
    expect(second.headers.get('content-security-policy-report-only')).not.toBe(reportOnly);
    expect(selectors).toEqual(expect.arrayContaining(['script', 'link[rel="preload"][as="script"]', 'link[rel="modulepreload"]']));
  });
  it.each(['https://www.jonbranding.uz', site])('only lets the app start analytics on %s', async origin => {
    stubRewriter();
    const response = secureWebsiteResponse(new Request(origin), html());
    const nonce = /nonce="([^"]+)"/.exec(await response.text())?.[1];
    expect(nonce).toBeTruthy();
    const elem = response.headers.get('content-security-policy')?.split('; ')
      .find(d => d.startsWith('script-src-elem '));
    expect(elem).toContain(`'nonce-${nonce}'`);
    expect(elem).toContain(`${origin}/_next/`);
    expect(elem).toContain(`${origin}/cdn-cgi/`);
    expect(elem).toContain('https://challenges.cloudflare.com');
    expect(elem).not.toContain("'self'");
    expect(elem).not.toContain("'unsafe-inline'");
    expect(elem).not.toContain('/ewxr/');
  });

  it('keeps the original script policy on preview hosts', () => {
    stubRewriter();
    const response = secureWebsiteResponse(new Request('https://preview.example.org'), html());
    expect(response.headers.get('content-security-policy')).not.toContain('script-src-elem');
  });

  it('skips non-HTML, HEAD and 304 responses so a cached body never meets a new nonce', () => {
    stubRewriter();
    const skipped = [
      secureWebsiteResponse(new Request(site), new Response('{}', { headers: { 'content-type': 'application/json', 'content-security-policy': policy } })),
      secureWebsiteResponse(new Request(site, { method: 'HEAD' }), html()),
      secureWebsiteResponse(new Request(site), new Response(null, { status: 304, headers: { 'content-type': 'text/html', 'content-security-policy': policy } })),
      secureWebsiteResponse(new Request(site), new Response('<script>1</script>', { headers: { 'content-type': 'text/html' } })),
    ];
    for (const response of skipped) expect(response.headers.has('content-security-policy-report-only')).toBe(false);
  });
});
