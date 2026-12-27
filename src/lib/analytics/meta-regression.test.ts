// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getAnalyticsLoaderScript } from './loader-script';
import { trackLead, trackMetaPageView } from './index';

const ids = { gtmId: 'GTM-FAKE', gaId: 'G-FAKE', adsId: 'AW-FAKE' };
function fixture(cookie = 'cookie_consent_accepted=true', host = 'jonbranding.uz') {
  const scripts: Array<{src?: string; nonce?: string}> = [];
  const callbacks = new Map<string, () => void>();
  const append = (el: {src?: string; nonce?: string}) => scripts.push(el);
  const head = { appendChild: append };
  const doc = {
    cookie, currentScript: {nonce:'synthetic-nonce'}, head,
    createElement: () => ({}),
    getElementsByTagName: (tag:string) => tag === 'head' ? [head] : [{parentNode:{insertBefore:append}}],
  };
  const win = {
    location: {hostname:host, pathname:'/uz', search:'', href:'https://'+host+'/uz'},
    addEventListener: (key:string, fn:()=>void) => callbacks.set(key, fn),
  } as any;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document',doc);
  const run = () => new Function(getAnalyticsLoaderScript(ids))();
  return {scripts,callbacks,doc,win,run};
}
afterEach(() => vi.unstubAllGlobals());

describe('Meta browser regression, isolated fake DOM (no network)', () => {
  it('does not treat a lookalike cookie name or value as consent', () => {
    const f = fixture('not_cookie_consent_accepted=true; cookie_consent_accepted=trueish');
    f.run();
    expect(f.scripts).toHaveLength(0);
  });

  it('ignores an acceptance event without the actual cookie', () => {
    const f = fixture('cookie_consent_accepted=false');
    f.run();
    f.callbacks.get('cookie-consent-accepted')!();
    expect(f.scripts).toHaveLength(0);
  });

  it('counts initial PageView once, then each real route transition once', () => {
    const f = fixture();
    f.run();
    trackMetaPageView();
    f.win.location.pathname = '/uz/narxlar';
    f.win.location.href = 'https://jonbranding.uz/uz/narxlar';
    trackMetaPageView();
    trackMetaPageView();
    f.win.location.pathname = '/uz';
    f.win.location.href = 'https://jonbranding.uz/uz';
    trackMetaPageView();
    expect(f.win.fbq.queue.filter((args:any) => args[0] === 'track' && args[1] === 'PageView')).toHaveLength(3);
  });

  it('uses the script nonce for the Meta vendor and does not initialize on rejected consent', () => {
    const f = fixture();
    f.run();
    expect(f.scripts.find(s=>s.src && new URL(s.src, 'https://jonbranding.uz').hostname === 'connect.facebook.net')?.nonce).toBe('synthetic-nonce');
    f.doc.cookie = 'cookie_consent_accepted=false';
    f.win.location.pathname = '/privacy';
    trackMetaPageView();
    trackLead({source:'test',eventId:'lead_fake',serverTracked:true});
    expect(f.win.fbq.queue.filter((args:any)=>args[0]==='track')).toHaveLength(1);
  });

  it('queues one standard Lead with the same eventID even if UI repeats success', () => {
    const f = fixture();
    f.run();
    trackLead({source:'test',eventId:'lead_fake',serverTracked:true});
    trackLead({source:'test',eventId:'lead_fake',serverTracked:true});
    const lead = f.win.fbq.queue.filter((args:any)=>args[0]==='track' && args[1]==='Lead');
    expect(lead).toHaveLength(1);
    expect(lead[0][3]).toEqual({eventID:'lead_fake'});
  });
});
