import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getAnalyticsLoaderScript } from './loader-script';
import { trackLead } from './index';

const ids = { gtmId: 'GTM-TEST', gaId: 'G-TEST', adsId: 'AW-TEST' };

const run = () => new Function(getAnalyticsLoaderScript(ids))();

const reset = () => {
  delete window.gtag;
  delete window.fbq;
  delete window.dataLayer;
  delete (window as unknown as Record<string, unknown>).analyticsLoaded;
  document.cookie = 'cookie_consent_accepted=; max-age=0; path=/';
  document.head.innerHTML = '<script></script>';
};

beforeEach(reset);
afterEach(reset);

const isFacebookPixel = (src: string | null) => {
  if (!src) return false;
  try {
    return new URL(src, 'https://jonbranding.uz').hostname === 'connect.facebook.net';
  } catch {
    return false;
  }
};

describe('analytics loader script', () => {
  it('loads nothing before consent', () => {
    run();
    expect(window.gtag).toBeUndefined();
    expect(document.head.querySelectorAll('script[src]')).toHaveLength(0);
  });

  it('exposes a global gtag so lead conversions reach Google Ads', () => {
    document.cookie = 'cookie_consent_accepted=true; path=/';
    run();

    expect(typeof window.gtag).toBe('function');
    expect(window.dataLayer).toContainEqual(expect.objectContaining({ event: 'gtm.js' }));

    trackLead({ source: 'test_form', value: 100, eventId: 'lead_1' });

    const conversion = window.dataLayer!.find(
      (entry) => entry[0] === 'event' && entry[1] === 'conversion',
    );
    expect(conversion?.[2]).toEqual(
      expect.objectContaining({ event_id: 'lead_1', currency: 'UZS' }),
    );
  });

  it('passes the page CSP nonce to GTM so it can stamp the tags it injects', () => {
    const current = document.createElement('script');
    current.nonce = 'test-nonce';
    Object.defineProperty(document, 'currentScript', { value: current, configurable: true });
    try {
      document.cookie = 'cookie_consent_accepted=true; path=/';
      run();
    } finally {
      delete (document as unknown as Record<string, unknown>).currentScript;
    }
    const gtm = document.head.querySelector<HTMLScriptElement>('script[src*="gtm.js"]');
    expect(gtm?.nonce).toBe('test-nonce');
  });

  it('loads each vendor once even if consent fires again', () => {
    run();
    window.dispatchEvent(new CustomEvent('cookie-consent-accepted'));
    window.dispatchEvent(new CustomEvent('cookie-consent-accepted'));

    const srcs = Array.from(document.head.querySelectorAll('script[src]'), (s) =>
      s.getAttribute('src'),
    );
    expect(srcs.filter((src) => src?.includes('gtm.js'))).toHaveLength(1);
    expect(srcs.filter((src) => src?.includes('gtag/js?id=G-TEST'))).toHaveLength(1);
  });

  it('restricts Meta Pixel to jonbranding.uz and www.jonbranding.uz', () => {
    // Non-production host (e.g. localhost / happy-dom default)
    document.cookie = 'cookie_consent_accepted=true; path=/';
    run();

    const nonProdSrcs = Array.from(document.head.querySelectorAll('script[src]'), (s) =>
      s.getAttribute('src'),
    );
    expect(nonProdSrcs.some((src) => isFacebookPixel(src))).toBe(false);
    expect(typeof window.fbq).toBe('function'); // safe noop

    // Production host
    reset();
    Object.defineProperty(window, 'location', {
      value: { hostname: 'jonbranding.uz' },
      writable: true,
      configurable: true,
    });
    document.cookie = 'cookie_consent_accepted=true; path=/';
    run();

    const prodSrcs = Array.from(document.head.querySelectorAll('script[src]'), (s) =>
      s.getAttribute('src'),
    );
    expect(prodSrcs.some((src) => isFacebookPixel(src))).toBe(true);
  });
});
