import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);

type HeaderRule = { source: string; headers: { key: string; value: string }[] };

async function readSecurityHeaders(): Promise<Map<string, string>> {
  const nextConfig = require('../../next.config.js');
  const rules: HeaderRule[] = await nextConfig.headers();
  const catchAll = rules.find((rule) => rule.source === '/(.*)');
  if (!catchAll) throw new Error('Catch-all security header rule is missing');
  return new Map(catchAll.headers.map((item) => [item.key, item.value]));
}

async function readCsp(): Promise<Map<string, string[]>> {
  const headers = await readSecurityHeaders();
  const value = headers.get('Content-Security-Policy');
  if (!value) throw new Error('Content-Security-Policy header is missing');

  return new Map(
    value
      .split(';')
      .map((part) => part.trim().split(/\s+/))
      .filter((tokens) => tokens[0])
      .map(([directive, ...sources]) => [directive, sources] as [string, string[]]),
  );
}

/** CSP host-source moslashuvi: aniq origin yoki `https://*.domain` subdomenlari. */
function allows(sources: string[] | undefined, url: string): boolean {
  const { protocol, host } = new URL(url);
  return (sources ?? []).some((source) => {
    const match = source.match(/^(\w+:)\/\/(\*\.)?([^/:]+)(?::\*)?$/);
    if (!match || match[1] !== protocol) return false;
    return match[2] ? host.endsWith(`.${match[3]}`) : host === match[3];
  });
}

describe('Content-Security-Policy', () => {
  it('lets the analytics loader in [lang]/layout.tsx load every tag it injects', async () => {
    const csp = await readCsp();
    for (const url of [
      'https://www.googletagmanager.com/gtm.js?id=GTM-5GRQBW84',
      'https://www.googletagmanager.com/gtag/js?id=G-BTSGJQLMMV',
      'https://www.clarity.ms/tag/w7knsud9mg',
      'https://static.hotjar.com/c/hotjar-6527829.js?sv=6',
      'https://connect.facebook.net/en_US/fbevents.js',
      'https://mc.yandex.ru/metrika/tag.js',
    ]) {
      expect(allows(csp.get('script-src'), url), url).toBe(true);
    }
  });


  it('allows the Meta Pixel beacon via image and connect transports', async () => {
    const csp = await readCsp();
    const url = 'https://www.facebook.com/tr/?id=synthetic&ev=PageView';
    expect(allows(csp.get('img-src'), url)).toBe(true);
    expect(allows(csp.get('connect-src'), url)).toBe(true);
  });

  it('allows Google Ads conversion and remarketing endpoints', async () => {
    const csp = await readCsp();
    expect(allows(csp.get('script-src'), 'https://www.googleadservices.com/pagead/conversion_async.js')).toBe(true);
    expect(allows(csp.get('img-src'), 'https://googleads.g.doubleclick.net/pagead/viewthroughconversion/1')).toBe(true);
    expect(allows(csp.get('img-src'), 'https://www.googleadservices.com/pagead/conversion/1')).toBe(true);
    expect(allows(csp.get('connect-src'), 'https://googleads.g.doubleclick.net/pagead/1p-conversion')).toBe(true);
    expect(allows(csp.get('connect-src'), 'https://pagead2.googlesyndication.com/ccm/collect')).toBe(true);
    expect(allows(csp.get('frame-src'), 'https://td.doubleclick.net/td/rul/1')).toBe(true);
  });

  it('allows the Clarity script and its collect endpoint', async () => {
    const csp = await readCsp();
    expect(allows(csp.get('script-src'), 'https://scripts.clarity.ms/0.8.70/clarity.js')).toBe(true);
    expect(allows(csp.get('connect-src'), 'https://h.clarity.ms/collect')).toBe(true);
  });

  it('allows GA4 regional collection and the Amplitude SDK default endpoint', async () => {
    const csp = await readCsp();
    expect(allows(csp.get('connect-src'), 'https://region1.google-analytics.com/g/collect')).toBe(true);
    expect(allows(csp.get('connect-src'), 'https://region1.analytics.google.com/g/collect')).toBe(true);
    expect(allows(csp.get('connect-src'), 'https://api2.amplitude.com/2/httpapi')).toBe(true);
  });

  it('allows Google Ads conversion pixels on ad.doubleclick.net and other subdomains', async () => {
    const csp = await readCsp();
    for (const url of ['https://ad.doubleclick.net/activity;src=1', 'https://stats.g.doubleclick.net/g/collect']) {
      expect(allows(csp.get('connect-src'), url), url).toBe(true);
      expect(allows(csp.get('img-src'), url), url).toBe(true);
    }
  });

  it('allows the Oisha callback widget and its call-tracking API', async () => {
    const csp = await readCsp();
    expect(allows(csp.get('script-src'), 'https://oisha.jonbranding.uz/api/callback-widget.js')).toBe(true);
    expect(allows(csp.get('connect-src'), 'https://oisha.jonbranding.uz/api/call-tracking/config')).toBe(true);
  });

  it('allows Google Preferred Sources publisher script and endpoints', async () => {
    const csp = await readCsp();
    expect(allows(csp.get('script-src'), 'https://news.google.com/swg/js/v1/publisher.js')).toBe(true);
    expect(allows(csp.get('connect-src'), 'https://news.google.com/swg/api/v1')).toBe(true);
    expect(allows(csp.get('frame-src'), 'https://news.google.com/swg/ui')).toBe(true);
  });

  it('keeps unsafe-eval out of non-development builds and blocks plugins', async () => {
    const csp = await readCsp();
    expect(csp.get('script-src')).not.toContain("'unsafe-eval'");
    expect(csp.get('object-src')).toEqual(["'none'"]);
    expect(csp.get('script-src-attr')).toEqual(["'none'"]);
    expect(csp.get('base-uri')).toEqual(["'none'"]);
    expect(csp.get('manifest-src')).toEqual(["'self'"]);
    expect(csp.get('frame-ancestors')).toEqual(["'self'"]);
  });

  it('sets hardened browser security headers on all routes', async () => {
    const headers = await readSecurityHeaders();
    const permissions = headers.get('Permissions-Policy') || '';
    expect(permissions).toContain('camera=()');
    expect(permissions).toContain('microphone=()');
    expect(permissions).toContain('geolocation=()');
    expect(headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin-allow-popups');
    expect(headers.get('X-XSS-Protection')).toBe('0');
  });
});
