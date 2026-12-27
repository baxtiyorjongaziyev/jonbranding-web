'use client';

import { hasAnalyticsConsent } from './consent';
import { DEFAULT_GA_MEASUREMENT_ID } from './google-tag';

export const DEFAULT_GA_TRACKING_ID = DEFAULT_GA_MEASUREMENT_ID;
export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID || DEFAULT_GA_TRACKING_ID;

export const event = (name: string, params: Record<string, any>) => {
  if (!hasAnalyticsConsent() || typeof window.gtag !== 'function' || !GA_TRACKING_ID) {
    return;
  }
  window.gtag('event', name, params);
};
