import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { getSalesContent } from '@/lib/sales-content';
import { getSalesFlow } from '@/lib/sales-flow';
import { trackCtaClick } from '@/lib/analytics';
import ClientEnhancements from './client-enhancements';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useSearchParams: () => null,
}));
vi.mock('@/components/ui/toaster', () => ({ Toaster: () => null }));
// The independent install prompt queries display-mode, which jsdom does not implement.
vi.mock('@/components/pwa/pwa-installer', () => ({ default: () => null }));
vi.mock('@/lib/analytics', () => ({
  trackCtaClick: vi.fn(), trackEvent: vi.fn(), trackMetaPageView: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('opens an early callback request once with localized fallback when the widget is unavailable', async () => {
  vi.stubGlobal('__pendingContactModal', { via: 'oisha', source: 'homepage_hero' });
  render(<ClientEnhancements lang="ru" />);

  expect(await screen.findByRole('dialog', {}, { timeout: 4000 })).toHaveAccessibleName(getSalesFlow('ru').consultation);
  expect(document.querySelector('#tariflar-service')).toHaveValue(getSalesContent('ru').ui.notSure);
  expect(trackCtaClick).toHaveBeenCalledOnce();
  expect('__pendingContactModal' in window).toBe(false);
});

it('leaves widget requests alone and honors a later explicit project service', async () => {
  vi.stubGlobal('OishaCallback', {});
  render(<ClientEnhancements lang="uz" />);
  fireEvent(window, new CustomEvent('openContactModal', { detail: { via: 'oisha' } }));
  expect(screen.queryByRole('dialog')).toBeNull();

  fireEvent(window, new CustomEvent('openContactModal', { detail: { service: 'Logo', intent: 'project' } }));
  expect(await screen.findByRole('dialog', {}, { timeout: 4000 })).toHaveAccessibleName(getSalesContent('uz').ui.modal.title);
  expect(document.querySelector('#tariflar-service')).toHaveValue('Logo');
});
