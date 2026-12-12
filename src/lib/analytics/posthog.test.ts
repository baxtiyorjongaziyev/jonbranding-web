// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fake = vi.hoisted(() => ({ init: vi.fn(), capture: vi.fn() }));
vi.mock('posthog-js', () => ({ default: fake }));
const consent = (key: string, value: string) => { document.cookie = key + '=' + value + '; path=/'; };
const accept = () => {
  consent('cookie_consent_accepted', 'true');
  consent('posthog_consent_v1', 'true');
};
async function analytics() {
  vi.resetModules();
  return import('./posthog');
}
beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN', 'phc_test_only');
  vi.clearAllMocks();
  consent('cookie_consent_accepted', 'false');
  consent('posthog_consent_v1', 'false');
  window.history.replaceState({}, '', '/en/narxlar?phone=private');
});
afterEach(() => vi.unstubAllEnvs());

describe('PostHog tracking', () => {
  it('does not initialize on old or rejected consent', async () => {
    const { trackPostHog } = await analytics();
    consent('cookie_consent_accepted', 'true');
    trackPostHog('page_viewed');
    await Promise.resolve();
    expect(fake.init).not.toHaveBeenCalled();
  });

  it('accepts public routes and records only confirmed outcomes without query strings', async () => {
    const { trackPostHog, postHogContext } = await analytics();
    accept();
    expect(postHogContext('/en')).toEqual({ page: 'home', language: 'en' });
    expect(postHogContext('/uznarxlar')).toBeNull();
    expect(postHogContext('/en/account/123')).toBeNull();
    trackPostHog('page_viewed');
    trackPostHog('page_viewed');
    trackPostHog('lead_form_submitted');
    trackPostHog('lead_confirmed');
    await vi.waitFor(() => expect(fake.capture).toHaveBeenCalledTimes(2));
    expect(fake.capture.mock.calls.map(([name]) => name)).toEqual(['$pageview', 'consultation_confirmed']);
    expect(fake.capture.mock.calls[0][1].$current_url).toMatch(/\/en\/narxlar$/);
    const options = fake.init.mock.calls[0][1];
    expect(options.disable_session_recording).toBe(true);
    expect(options.before_send({ event: 'consultation_confirmed', properties: { phone: 'private', page: 'narxlar' } }).properties).toEqual({ page: 'narxlar' });
    consent('posthog_consent_v1', 'false');
    expect(options.before_send({ event: 'consultation_confirmed', properties: {} })).toBeNull();
  });
});
