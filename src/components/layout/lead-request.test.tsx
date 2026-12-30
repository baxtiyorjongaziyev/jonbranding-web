import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import { getSalesContent } from '@/lib/sales-content';
import { getSalesFlow } from '@/lib/sales-flow';
import { trackCtaClick } from '@/lib/analytics';
import ClientEnhancements from './client-enhancements';
import MobileNavBar from './mobile-nav-bar';

const route = vi.hoisted(() => ({ path: '/' }));
vi.mock('next/navigation', () => ({
  usePathname: () => route.path,
  useSearchParams: () => null,
}));
vi.mock('@/components/ui/toaster', () => ({ Toaster: () => null }));
vi.mock('@/components/oisha-widget', () => ({
  default: ({ chatRequest }: { chatRequest: number }) => <div>chat {chatRequest}</div>,
}));
vi.mock('@/components/proactive-trigger', () => ({ default: () => null }));
// The independent install prompt queries display-mode, which jsdom does not implement.
vi.mock('@/components/pwa/pwa-installer', () => ({ default: () => <div>installer ready</div> }));
vi.mock('@/lib/analytics', () => ({
  trackCtaClick: vi.fn(), trackEvent: vi.fn(), trackMetaPageView: vi.fn(),
}));

afterEach(() => {
  cleanup();
  route.path = '/';
  Reflect.deleteProperty(window, '__pendingContactModal');
  Reflect.deleteProperty(window, '__pendingOisha');
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('serves the home bar visible before hydration and consumes one early chat click', async () => {
  route.path = '/en/';
  const bar = <MobileNavBar lang="en" initiallyVisible />;
  const html = renderToStaticMarkup(bar);
  expect(html).toContain('data-mobile-quick-actions');
  expect(html).toContain('opacity:1');
  expect(html).toContain('fx-orb__wave');
  expect(html).not.toContain('<canvas');
  render(bar);
  fireEvent.click(screen.getByRole('button', { name: 'Oisha AI' }));
  render(<ClientEnhancements lang="en" headerDictionary={{}} />);
  expect(await screen.findByText('chat 1', {}, { timeout: 4000 })).toBeInTheDocument();
  expect(await screen.findByText('installer ready', {}, { timeout: 4000 })).toBeInTheDocument();
  expect('__pendingOisha' in window).toBe(false);
  expect(screen.getAllByRole('navigation')).toHaveLength(1);
  expect(screen.queryByRole('dialog', { name: 'Cookie' })).toBeNull();
});

it('still loads both controls lazily away from the home route', async () => {
  route.path = '/en/portfolio';
  render(<ClientEnhancements lang="en" headerDictionary={{}} />);
  fireEvent(window, new CustomEvent('toggleOisha'));
  expect(await screen.findByRole('dialog', { name: 'Cookie' }, { timeout: 4000 })).toBeInTheDocument();
  expect(await screen.findByRole('navigation', {}, { timeout: 4000 })).toBeInTheDocument();
});

it('opens an early callback request once with localized fallback when the widget is unavailable', async () => {
  render(<MobileNavBar lang="ru" initiallyVisible />);
  fireEvent.click(screen.getByRole('button', { name: 'Audit' }));
  render(<ClientEnhancements lang="ru" />);

  expect(await screen.findByRole('dialog', {}, { timeout: 4000 })).toHaveAccessibleName(getSalesFlow('ru').consultation);
  expect(document.querySelector('#tariflar-service')).toHaveValue(getSalesContent('ru').ui.notSure);
  expect(trackCtaClick).toHaveBeenCalledOnce();
  expect(trackCtaClick).toHaveBeenCalledWith(expect.objectContaining({ source: 'mobile_nav_bar' }));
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
