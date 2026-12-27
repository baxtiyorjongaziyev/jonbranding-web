export const ANALYTICS_CONSENT = /(?:^|;\s*)cookie_consent_accepted=true(?:;|$)/;

/** Recheck consent for every call, including when cookie access is blocked. */
export function consentedCookies(): string | undefined {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    const cookies = document.cookie;
    if (ANALYTICS_CONSENT.test(cookies)) return cookies;
  } catch {
    // Browsers can deny access to document.cookie.
    return;
  }
}

export const hasAnalyticsConsent = () => consentedCookies() !== undefined;
