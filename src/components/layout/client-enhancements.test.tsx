import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { GA_TRACKING_ID } from '@/lib/analytics/gtag';
import { googleTagFor } from '@/lib/analytics/google-tag';
import { getAnalyticsLoaderScript } from '@/lib/analytics/loader-script';
import ClientEnhancements from './client-enhancements';

let route = new URL(window.location.href);

vi.mock('next/navigation', () => ({
  usePathname: () => route.pathname,
  useSearchParams: () => route.searchParams,
}));
vi.mock('next/dynamic', () => ({ default: () => () => null }));
vi.mock('@/components/ui/toaster', () => ({ Toaster: () => null }));
vi.mock('@/components/sales/lead-modal', () => ({ default: () => null }));
vi.mock('@/lib/sales-content', () => ({ getSalesContent: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.cookie = 'cookie_consent_accepted=; Max-Age=0; path=/';
  window.history.replaceState(null, '', '/');
});

it('leaves GA4 history page views to Enhanced Measurement while retaining page_viewed', async () => {
  window.history.replaceState(null, '', '/uz');
  route = new URL(window.location.href);
  document.cookie = 'cookie_consent_accepted=true; path=/';

  // Execute the real loader in a detached document so no vendor scripts run.
  const doc = document.implementation.createHTMLDocument();
  Object.defineProperty(doc, 'cookie', { get: () => document.cookie });
  const win: Pick<Window, 'location' | 'addEventListener' | 'gtag' | 'dataLayer'> = {
    location: window.location, addEventListener: vi.fn(),
  };
  const script = getAnalyticsLoaderScript({
    gaId: GA_TRACKING_ID, gtmId: 'GTM-TEST', adsId: 'AW-TEST',
  });
  new Function('window', 'document', script)(win, doc);
  const queue = win.dataLayer!;
  expect(queue.filter(e => e[0] === 'config' && e[1] === googleTagFor(GA_TRACKING_ID))).toHaveLength(1);
  const afterLoader = queue.length;
  vi.stubGlobal('gtag', win.gtag);
  vi.stubGlobal('dataLayer', queue);
  vi.stubGlobal('requestIdleCallback', (run: () => void) => { run(); return 1; });
  vi.stubGlobal('cancelIdleCallback', vi.fn());

  const { rerender } = render(<ClientEnhancements />);
  const renderRoute = () => {
    route = new URL(window.location.href);
    rerender(<ClientEnhancements />);
  };
  window.history.pushState(null, '', '/uz/portfolio');
  renderRoute();
  window.history.pushState(null, '', '/uz/portfolio?category=logo');
  renderRoute();
  const back = new Promise(resolve => window.addEventListener('popstate', resolve, { once: true }));
  window.history.back();
  await back;
  renderRoute();

  const updates = queue.slice(afterLoader);
  expect(updates.filter(e => e[0] === 'config')).toHaveLength(0);
  expect(updates.filter(e =>
    e.event === 'page_view' || (e[0] === 'event' && e[1] === 'page_view')
  )).toHaveLength(0);
  const paths = ['/uz', '/uz/portfolio', '/uz/portfolio?category=logo', '/uz/portfolio'];
  const customViews = updates.filter(e => e[0] === 'event' && e[1] === 'page_viewed');
  expect(customViews.map(e => e[2].page_location)).toEqual(
    paths.map(path => new URL(path, window.location.origin).href),
  );
});
