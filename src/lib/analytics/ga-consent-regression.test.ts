// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { event, GA_TRACKING_ID } from './gtag';
import { getGaClientId, trackEvent, trackLead } from './index';
import { googleTagFor } from '@/lib/analytics/google-tag';
import { getAnalyticsLoaderScript } from './loader-script';

function fixture(cookie = '') {
  const scripts: Array<{ src?: string }> = [];
  const callbacks = new Map<string, () => void>();
  const append = (script: { src?: string }) => scripts.push(script);
  const head = { appendChild: append };
  const doc = {
    cookie, currentScript: { nonce: 'test-nonce' }, head,
    createElement: () => ({}),
    getElementsByTagName: (tag: string) => tag === 'head' ? [head] : [{ parentNode: { insertBefore: append } }],
  };
  const win = {
    location: { hostname: 'localhost', pathname: '/narxlar', search: '', href: 'https://localhost/narxlar' },
    addEventListener: (name: string, callback: () => void) => callbacks.set(name, callback),
    amplitude: { track: vi.fn() },
  } as unknown as Window;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  const load = () => new Function(getAnalyticsLoaderScript({
    gaId: GA_TRACKING_ID, gtmId: 'GTM-TEST', adsId: 'AW-TEST',
  }))();
  return { win, doc, scripts, callbacks, load };
}

afterEach(() => vi.unstubAllGlobals());

describe('GA4 and GTM consent boundaries (no network)', () => {
  it.each(['', 'cookie_consent_accepted=false', 'not_cookie_consent_accepted=true', 'cookie_consent_accepted=trueish'])(
    'does not queue pre-consent activity for later GTM replay: %s', (cookie) => {
      const f = fixture(cookie);
      f.load();
      trackEvent({ action: 'private_before_consent' });
      trackLead({ source: 'test_form', eventId: 'before-consent' });
      expect(f.win.dataLayer).toBeUndefined();
      expect(f.win.amplitude!.track).not.toHaveBeenCalled();
      expect(f.scripts).toHaveLength(0);

      f.doc.cookie = 'cookie_consent_accepted=true';
      f.callbacks.get('cookie-consent-accepted')!();
      expect(f.win.dataLayer!.some(entry => entry.event === 'private_before_consent')).toBe(false);
      expect(f.win.dataLayer!.some(entry => entry.event === 'generate_lead')).toBe(false);
    },
  );

  it('blocks GA helpers when a loaded SDK outlives consent', () => {
    const f = fixture('cookie_consent_accepted=true');
    f.load();
    const gtag = vi.fn();
    f.win.gtag = gtag;
    f.doc.cookie = 'cookie_consent_accepted=false';
    event('after-rejection', {});
    trackEvent({ action: 'after-rejection' });
    trackLead({ source: 'test_form', eventId: 'after-rejection' });
    expect(gtag).not.toHaveBeenCalled();
    expect(f.win.amplitude!.track).not.toHaveBeenCalled();
  });

  it('blocks direct calls through the loader stub after the cookie expires', () => {
    const f = fixture('cookie_consent_accepted=true');
    f.load();
    const count = f.win.dataLayer!.length;
    f.doc.cookie = '';
    f.win.gtag!('event', 'ai_referral', {});
    expect(f.win.dataLayer).toHaveLength(count);
  });

  it('preserves GA ID, GTM initialization and conversions after acceptance', () => {
    const f = fixture('other=1; cookie_consent_accepted=true; next=2');
    f.load();
    expect(f.scripts.filter(s => s.src?.includes('gtm.js?id=GTM-TEST'))).toHaveLength(1);
    f.callbacks.get('cookie-consent-accepted')!();
    expect(f.win.dataLayer!.filter(e => e[0] === 'config' && e[1] === googleTagFor(GA_TRACKING_ID))).toHaveLength(1);
    event('accepted', { source: 'test' });
    trackLead({ source: 'test_form', eventId: 'accepted-lead' });
    expect(f.win.dataLayer!.some(e => e[0] === 'event' && e[1] === 'conversion')).toBe(true);
    expect(f.win.dataLayer!.some(e => e[0] === 'event' && e[1] === 'accepted')).toBe(true);
  });

  it('loads the working Google tag once for the active GA4 destination', () => {
    const f = fixture('cookie_consent_accepted=true');
    new Function(getAnalyticsLoaderScript({
      gaId: 'G-BTSGJQLMMV', gtmId: 'GTM-TEST', adsId: 'AW-TEST',
    }))();
    expect(f.scripts.filter(s => s.src?.includes('/gtag/js')).map(s => s.src))
      .toEqual(['https://www.googletagmanager.com/gtag/js?id=GT-PZZS3M84']);
    expect(f.win.dataLayer!.filter(e => e[0] === 'config').map(e => e[1]))
      .toEqual(['GT-PZZS3M84', 'AW-TEST']);
    expect(googleTagFor('G-OTHER')).toBe('G-OTHER');
  });

  it('never passes a stale GA client id into a form without consent', () => {
    const f = fixture('_ga=GA1.1.123.456; cookie_consent_accepted=false');
    expect(getGaClientId()).toBeUndefined();
    f.doc.cookie = '_ga=GA1.1.123.456; cookie_consent_accepted=true';
    expect(getGaClientId()).toBe('123.456');
  });

  it('leaves tracking off when the browser prevents cookie access', () => {
    const f = fixture();
    Object.defineProperty(f.doc, 'cookie', { get() { throw new Error('denied'); } });
    f.load();
    trackEvent({ action: 'blocked' });
    expect(getGaClientId()).toBeUndefined();
    expect(f.scripts).toHaveLength(0);
    expect(f.win.dataLayer).toBeUndefined();
  });

  it('does not throw without a browser', () => {
    vi.stubGlobal('window', undefined);
    vi.stubGlobal('document', undefined);
    expect(getGaClientId()).toBeUndefined();
    expect(() => event('server-render', {})).not.toThrow();
  });
});
