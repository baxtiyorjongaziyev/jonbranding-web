'use client';

export const POSTHOG_CONSENT_KEY = 'posthog_consent_v1';
const TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const HOST = 'https://us.i.posthog.com';

export const postHogEnabled = () => Boolean(TOKEN?.startsWith('phc_'));

function hasCookie(key: string) {
  return typeof document !== 'undefined' && document.cookie.split(/;\s*/).includes(key + '=true');
}
export function hasPostHogConsent() {
  return hasCookie('cookie_consent_accepted') && hasCookie(POSTHOG_CONSENT_KEY);
}

const pages = new Set(['', 'narxlar', 'online-brief', 'contact', 'portfolio', 'logo-dizayn', 'naming', 'brendbuk', 'firma-uslubi', 'qadoq-dizayni', 'patentlash', 'brend-strategiya', 'paketlar']);
const events: Readonly<Record<string, string>> = {
  page_viewed: '$pageview',
  pricing_service_open: 'pricing_service_open',
  lead_form_requested: 'consultation_requested',
  modal_open: 'consultation_form_opened',
  lead_confirmed: 'consultation_confirmed',
};

export function postHogContext(path: string) {
  if (!path.startsWith('/') || path.startsWith('//')) return null;
  const segments = path.slice(1).replace(/\/$/, '').split('/');
  const language = /^(uz|ru|en|zh)$/.test(segments[0]) ? segments.shift()! : 'uz';
  const page = segments[0] ?? '';
  if (segments.length > 1 || !pages.has(page)) return null;
  return { page: page || 'home', language };
}

const allowed = new Set([
  'distinct_id', '$device_id', '$session_id', '$window_id', '$insert_id',
  '$lib', '$lib_version', '$process_person_profile', '$is_identified',
  '$current_url', '$host', '$pathname', 'page', 'language', 'device',
]);

let sdk: Promise<typeof import('posthog-js').default> | undefined;
let lastPage: string | undefined;

export function trackPostHog(action: string) {
  if (!TOKEN || !postHogEnabled() || !hasPostHogConsent()) return;
  const name = Object.hasOwn(events, action) ? events[action] : undefined;
  const path = window.location.pathname;
  const context = postHogContext(path);
  if (!context && action === 'page_viewed') lastPage = undefined;
  if (!name || !context) return;
  if (action === 'page_viewed' && lastPage === path) return;
  if (action === 'page_viewed') lastPage = path;
  const token = TOKEN;

  sdk ??= import('posthog-js').then(({ default: posthog }) => {
    posthog.init(token, {
      api_host: HOST,
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_external_dependency_loading: true,
      advanced_disable_flags: true,
      advanced_disable_decide: true,
      person_profiles: 'never',
      persistence: 'localStorage',
      ip: false,
      before_send: (event) => {
        if (!event || !hasPostHogConsent() || !Object.values(events).includes(event.event)) return null;
        return {
          ...event,
          properties: Object.fromEntries(Object.entries(event.properties ?? {}).filter(([key]) => allowed.has(key))),
        };
      },
    });
    return posthog;
  });

  const origin = window.location.origin;
  const device = window.innerWidth <= 767 ? 'mobile' : 'desktop';
  void sdk.then((posthog) => {
    if (!hasPostHogConsent()) return;
    posthog.capture(name, {
      ...context, device,
      $current_url: origin + path,
      $host: new URL(origin).host,
      $pathname: path,
    });
  }).catch(() => {
    sdk = undefined;
    lastPage = undefined;
  });
}
