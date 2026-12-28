import { afterEach, expect, it, vi } from 'vitest';
import { fetchHomeDocument, homeDocumentLocale } from './home-document-cache';

const request = (path = '/', headers: HeadersInit = {}) =>
  new Request(new URL(path, 'https://jonbranding.uz'), { headers });
const html = (headers: HeadersInit = {}, status = 200) => new Response('document', {
  status,
  headers: {
    'content-type': 'text/html; charset=utf-8',
    'content-security-policy': "script-src 'self'",
    'cache-control': 's-maxage=21600, stale-while-revalidate=3600',
    'x-opennext-cache': 'HIT',
    etag: '"origin"',
    ...headers,
  },
});
afterEach(() => vi.unstubAllGlobals());

it('keeps language negotiation and explicit language choices in middleware', () => {
  for (const lang of ['ru', 'zh', 'en']) {
    expect(homeDocumentLocale(request('/' + lang, { 'accept-language': 'uz' }))).toBe(lang);
    expect(homeDocumentLocale(request('/', { 'accept-language': lang }))).toBeUndefined();
    expect(homeDocumentLocale(request('/', { 'accept-language': lang, 'cf-ipcountry': 'UZ' }))).toBe('uz');
  }
  expect(homeDocumentLocale(request('/', { 'accept-language': 'uz-UZ,ru;q=0.8' }))).toBe('uz');
  expect(homeDocumentLocale(request('/', { 'accept-language': 'uz;q=0.1,en;q=1' }))).toBeUndefined();
  expect(homeDocumentLocale(request('/', { 'x-country-code': 'US', 'cf-ipcountry': 'UZ', 'accept-language': 'ru' }))).toBeUndefined();
});

it('excludes other hosts, routes, query strings, router requests, previews and reloads', () => {
  for (const path of ['https://patent.jonbranding.uz/', '/uz', '/en/blog', '/?__rewrite=1', '/?_rsc=123']) {
    expect(homeDocumentLocale(request(path))).toBeUndefined();
  }
  for (const name of ['authorization', 'rsc', 'next-router-state-tree', 'x-isr', 'x-prerender-revalidate', 'range']) {
    expect(homeDocumentLocale(request('/', { [name]: '1' }))).toBeUndefined();
  }
  for (const cookie of ['NEXT_LOCALE=ru', '__prerender_bypass=test', '__Host-jb-intake=first; user=second']) {
    expect(homeDocumentLocale(request('/', { cookie }))).toBeUndefined();
  }
  expect(homeDocumentLocale(request('/', { 'cache-control': 'max-age=0' }))).toBeUndefined();
  expect(homeDocumentLocale(new Request(request(), { method: 'POST' }))).toBeUndefined();
});

function setup(page = () => html()) {
  const entries = new Map<string, Response>();
  const match = vi.fn(async (key: Request) => entries.get(key.url)?.clone());
  const put = vi.fn(async (key: Request, value: Response) => { entries.set(key.url, value); });
  vi.stubGlobal('caches', { open: async () => ({ match, put }) });
  const ctx = { waitUntil: vi.fn() };
  const load = vi.fn(async (_req: Request) => page());
  const get = (req = request(), build = 'a', links = '') => fetchHomeDocument(req, build, ctx, load, Date.now(), links);
  return { get, load, match, put, ctx };
}

it('announces this build’s styles on fresh and cached HTML without modifying the template', async () => {
  const links = '</_next/static/css/aa.css>; rel=preload; as=style';
  const { get, put } = setup();
  for (let i = 0; i < 2; i++) {
    const page = await get(request(), 'a', links);
    expect(page.headers.get('link')).toBe(links);
  }
  expect(put.mock.calls[0][1].headers.has('link')).toBe(false);
  expect((await get(request('/?q=1'), 'a', links)).headers.has('link')).toBe(false);
  expect((await setup(() => html({}, 500)).get(request(), 'a', links)).headers.has('link')).toBe(false);
});

it('preloads public styles on reloads and ordinary cookie visits without caching the page', async () => {
  const styles = '</_next/static/css/aa.css>; rel=preload; as=style';
  const existing = '</icon.svg>; rel=icon';
  const { get, match, put, load } = setup(() => html({
    link: existing, 'cache-control': 'private, no-store', 'set-cookie': 'test=1',
  }));
  for (const [key, value] of [['cache-control', 'max-age=0'], ['pragma', 'no-cache'], ['cookie', 'NEXT_LOCALE=uz']]) {
    const original = request('/', { [key]: value });
    const page = await get(original, 'a', styles);
    expect(load).toHaveBeenLastCalledWith(original);
    expect(page.headers.get('link')).toBe(existing + ', ' + styles);
    expect(page.headers.get('cache-control')).toBe('private, no-store');
    expect(page.headers.get('set-cookie')).toBe('test=1');
    expect(await page.text()).toBe('document');
  }
  expect(match).not.toHaveBeenCalled();
  expect(put).not.toHaveBeenCalled();
});

it('keeps previews, non-document requests and redirects out of style preloads', async () => {
  const styles = '</_next/static/css/aa.css>; rel=preload; as=style';
  for (const [key, value] of [['cookie', '__prerender_bypass=1'], ['rsc', '1'], ['authorization', 'test'],
    ['next-router-prefetch', '1'], ['sec-purpose', 'prefetch'], ['if-none-match', '"test"']]) {
    const page = await setup().get(request('/', { [key]: value }), 'a', styles);
    expect(page.headers.has('link')).toBe(false);
  }
  const english = request('/', { 'accept-language': 'en' });
  for (const response of [html({ location: '/en' }, 307), html({ 'content-type': 'text/x-component' })]) {
    expect((await setup(() => response).get(english, 'a', styles)).headers.has('link')).toBe(false);
  }
});

it('isolates builds and locales, strips viewer headers and never extends a hit', async () => {
  const { get, load, put } = setup();
  const miss = await get(request('/', { cookie: '__Host-jb-intake=first', 'x-custom': 'first' }));
  expect(Object.fromEntries(load.mock.calls[0][0].headers)).toEqual({
    host: 'jonbranding.uz', accept: 'text/html', 'accept-language': 'uz',
  });
  expect(miss.headers.get('server-timing')).toContain('MISS');
  const hit = await get();
  expect(hit.headers.get('server-timing')).toContain('HIT');
  expect(await hit.text()).toBe('document');
  expect(hit.headers.get('cache-control')).toBe('private, no-store');
  expect(hit.headers.get('cdn-cache-control')).toBe('no-store');
  expect(hit.headers.has('etag')).toBe(false);
  expect(put).toHaveBeenCalledOnce();
  expect(put.mock.calls[0][1].headers.get('cache-control')).toBe('public, max-age=30');
  await get(request('/ru'));
  await get(request(), 'b');
  expect(load).toHaveBeenCalledTimes(3);
});

it('shares only cookie-free HTML across clearance and consent changes', async () => {
  const { get, load, put } = setup();
  for (const [choice, cache] of [['false', 'MISS'], ['true', 'HIT']]) {
    const cookie = `__Host-jb-intake=example; cf_clearance=opaque; cookie_consent_accepted=${choice}`;
    const response = await get(request('/', { cookie }));
    expect(response.headers.get('server-timing')).toContain(cache);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(response.headers.has('set-cookie')).toBe(false);
  }
  expect(load).toHaveBeenCalledOnce();
  expect(load.mock.calls[0][0].headers.has('cookie')).toBe(false);
  expect(put).toHaveBeenCalledOnce();
  expect(put.mock.calls[0][0].headers.has('cookie')).toBe(false);
  expect(put.mock.calls[0][1].headers.has('set-cookie')).toBe(false);
});

it('keeps mixed, unknown, preview, locale and malformed cookies out of the template cache', () => {
  for (const value of [
    'cookie_consent_accepted=trueish', 'cookie_consent_accepted=0', 'cf_clearance=',
    'cf_clearance_extra=x', 'NEXT_LOCALE=ru', '__prerender_bypass=x', 'session=x',
  ]) {
    const cookie = `cf_clearance=example; ${value}`;
    expect(homeDocumentLocale(request('/', { cookie }))).toBeUndefined();
  }
  expect(homeDocumentLocale(request('/', { cookie: 'cf_clearance=example', 'accept-language': 'en' }))).toBeUndefined();
});

it('respects the remaining OpenNext lifetime', async () => {
  const { get, put } = setup(() => html({ 'cache-control': 's-maxage=7' }));
  await get();
  expect(put.mock.calls[0][1].headers.get('cache-control')).toBe('public, max-age=7');
});

it('does not store errors, stale, private or already personalized documents', async () => {
  for (const page of [
    html({}, 503), html({ 'set-cookie': 'session=test' }), html({ 'x-opennext-cache': 'STALE' }),
    html({ 'cdn-cache-control': 'no-store' }), html({ 'cloudflare-cdn-cache-control': 'private' }),
    html({ 'cache-control': 's-maxage=1' }), html({ 'cache-control': 'private, s-maxage=60' }),
    html({ 'content-security-policy': "script-src 'nonce-owner'" }), html({ 'content-type': 'text/x-component' }),
  ]) {
    const { get, put } = setup(() => page);
    expect((await get()).status).toBe(page.status);
    expect(put).not.toHaveBeenCalled();
  }
});

it('continues serving on cache read and background write errors', async () => {
  const { get, load, match, put, ctx } = setup();
  match.mockRejectedValueOnce(new Error('read'));
  const original = request();
  expect(await (await get(original)).text()).toBe('document');
  expect(load).toHaveBeenCalledWith(original);
  put.mockRejectedValueOnce(new Error('write'));
  expect(await (await get()).text()).toBe('document');
  await expect(ctx.waitUntil.mock.calls[0][0]).resolves.toBeUndefined();
});
