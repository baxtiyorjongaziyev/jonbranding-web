import { instagramWork, isPricingWork, pricingWork } from './pricing-work';
import { cleanup, fireEvent, render, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Locale } from '@/lib/i18n/locale';
import { getSalesContent, serviceCategories } from '@/lib/sales-content';
import type { Service } from '@/lib/sales-content';
import NarxlarClient, { type ServiceCase } from './narxlar-client';

const leadModal = vi.hoisted(() => vi.fn());

vi.mock('next/image', () => ({ default: () => null }));
vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('@/components/sections/client-logos', () => ({ default: () => null }));
vi.mock('@/components/sales/lead-modal', () => ({
  default: (props: { open: boolean; presetService: string; intent?: string }) => {
    leadModal(props);
    return null;
  },
}));

import uz from '@/locales/uz.json';
const renderPage = (lang: Locale = 'uz', cases: ServiceCase[] = []) =>
  render(<NarxlarClient lang={lang} cases={cases} policy={uz.pricingPolicy} />);

const servicesOf = (lang: string): Service[] =>
  getSalesContent(lang).serviceGroups.flatMap((group) => group.items);

/** Topilmasa aniq xato beradi — `!` bilan jim o'tib ketmaydi. */
function el<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const found = root.querySelector<T>(selector);
  if (found === null) throw new Error(`Element topilmadi: ${selector}`);
  return found;
}

function serviceById(lang: string, id: string): Service {
  const service = servicesOf(lang).find((item) => item.id === id);
  if (service === undefined) throw new Error(`Xizmat topilmadi: ${id}`);
  return service;
}

beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    }
  );
});

afterEach(() => {
  cleanup();
  leadModal.mockClear();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

const precedes = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

describe('/narxlar layout (conversion audit K-5)', () => {
  it.each(['uz', 'ru', 'en', 'zh'] as const)('links to localized diagnostics from pricing in %s', (lang) => {
    const { container } = renderPage(lang);
    const prefix = lang === 'uz' ? '' : '/' + lang;
    const link = el(container, '#free-offer a');
    expect(link).toHaveAttribute('href', prefix + '/diagnostika?source=free_diagnostics_narxlar');
    expect(precedes(el(container, '#offer-vip'), link)).toBe(true);
    expect(precedes(link, el(container, '#services'))).toBe(true);
  });

  it('prioritizes packages and opens the exact offer selected', () => {
    const { container } = renderPage();
    expect(precedes(el(container, '#packages'), el(container, '#services'))).toBe(true);
    for (const pkg of getSalesContent('uz').packages) {
      fireEvent.click(el(container, '#offer-' + pkg.id + ' button'));
      expect(leadModal).toHaveBeenLastCalledWith(
        expect.objectContaining({
          open: true,
          presetService: pkg.name + ' ' + getSalesContent('uz').ui.modal.packageSuffix,
        })
      );
    }
  });

  it('shows each package and service without selection or disclosure', () => {
    const { container } = renderPage();
    expect(container.querySelectorAll('article[id^="offer-"]')).toHaveLength(4);
    for (const item of [...getSalesContent('uz').packages, ...servicesOf('uz')]) {
      const section = el(container, '#offer-' + item.id + ', #service-' + item.id);
      expect(section.closest('details')).toBeNull();
      expect(section.textContent).toContain(item.price);
    }
    expect(container.querySelectorAll('#services article')).toHaveLength(servicesOf('uz').length);
  });

  it.each(['uz', 'ru', 'en', 'zh'] as const)('gives each service its own call to action (%s)', (lang) => {
    const { container } = renderPage(lang);
    for (const service of servicesOf(lang)) {
      const row = el(container, `#service-${service.id}`);
      expect(within(row).getByRole('button', { name: service.cta, hidden: true })).toBeInTheDocument();
    }
    // Eski umumiy "Ariza qoldirish" sahifada qolmadi.
    expect(container.textContent).not.toContain('Ariza qoldirish');
    // JSX'da qattiq yozilgan o'zbekcha yorliqlar boshqa tillarga chiqmaydi.
    if (lang !== 'uz') {
      expect(container.textContent).not.toContain('Kimga');
      expect(container.textContent).not.toContain('Muddat:');
    }
  });

  it('keeps a portfolio proof link in the current Russian locale', () => {
    const { container } = renderPage('ru', [
      {
        slug: 'shirona',
        title: 'Пример',
        client: 'Sample',
        category: serviceCategories('naming')[0],
        categoryLabel: 'Нейминг',
        coverImage: '/sample.jpg',
      },
    ]);
    expect(el(container, '#service-naming a[href="/ru/portfolio/shirona"]')).toBeInTheDocument();
  });

  it('opens the consultation form with the chosen service preselected', () => {
    const logo = serviceById('uz', 'logo');
    const { container } = renderPage();
    fireEvent.click(within(el(container, '#service-logo')).getByRole('button', { name: logo.cta, hidden: true }));
    expect(leadModal).toHaveBeenLastCalledWith(
      expect.objectContaining({ open: true, presetService: logo.name, intent: 'consultation' })
    );
  });
});

it('restricts pricing examples and services to the selected work', () => {
  expect(pricingWork).toEqual({
    standard: ['unvan', 'belif'],
    identity: ['arfadel', 'prime-fit-brend-identikasi'],
    premium: ['shirona', 'arfadel'],
    vip: ['rashmilk', 'esviro-spa', 'boyarin'],
  });
  expect(isPricingWork({ slug: 'diletta' })).toBe(false);
  const cases = Object.values(pricingWork)
    .flat()
    .map((slug) => ({
      slug,
      title: slug,
      client: slug,
      category: 'packaging',
      categoryLabel: '',
      coverImage: '/sample.jpg',
    }));
  const { container } = renderPage('uz', cases);
  for (const [id, slugs] of Object.entries(pricingWork)) {
    const section = el(container, '#offer-' + id);
    expect(
      Array.from(section.querySelectorAll('a[href*="/portfolio/"]'))
        .filter((link) => !link.closest('#services'))
        .map((link) => link.getAttribute('href'))
    ).toEqual(slugs.map((slug) => '/portfolio/' + slug));
  }
});

it('keeps the milk carton and Miro sirok together in VIP', () => {
  const { container } = renderPage('uz', [
    {
      slug: 'rashmilk',
      title: 'Rash Milk',
      client: 'Rash Milk',
      category: 'packaging',
      categoryLabel: '',
      coverImage: '/milk.jpg',
      sirokImage: '/sirok.jpg',
    },
  ]);
  const vip = el(container, '#offer-vip');
  expect(vip.querySelectorAll('a[href="/portfolio/rashmilk"]')).toHaveLength(2);
  expect(vip.textContent).toContain(uz.pricingPolicy.miroSirok);
});

it('links the two Instagram covers and shows only verified reporting fields on targeting tiers', () => {
  const { container } = renderPage('uz', instagramWork);
  for (const item of instagramWork) {
    expect(el(container, '#offer-standard a[href="' + item.href + '"]')).toHaveTextContent(item.title);
    expect(el(container, '#service-naming a[href="' + item.href + '"]')).toHaveTextContent(item.title);
  }
  for (const tier of ['standard', 'premium', 'vip']) {
    expect(el(container, '#service-targeting-' + tier)).toHaveTextContent(uz.pricingPolicy.report.cost);
  }
});
