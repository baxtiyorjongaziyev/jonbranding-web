import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import uz from '@/locales/uz.json';
import { FALLBACK_COMPARISONS } from '@/lib/comparison-fallbacks';
import BeforeAfter from './sections/before-after';
import PortfolioDetailClient from './portfolio-detail-client';

const item = {
  title: 'SAVOD',
  client: 'SAVOD',
  slug: 'savod',
  category: 'brandbook' as const,
  coverImage: '/images/cms/portfolio/savod/savod-sign.webp',
  body: [],
  tags: [],
  description: '',
  galleryImages: ['https://cdn.sanity.io/images/h6ymmj0v/production/2e9cb3c04ab5f0c6b69cd1ab828223e561b9fdef-720x1280.png?w=1200&q=75&auto=format'],
};

afterEach(cleanup);

describe('portfolio detail', () => {
  it('renders one heading, a full-size local cover and lazy gallery links', () => {
    const { container } = render(
      <PortfolioDetailClient project={item} lang="uz" dictionary={{ ...uz.portfolio, ...uz.beforeAfter }} />,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('SAVOD');
    expect(screen.getAllByRole('link', { name: uz.portfolio.backBtn })[0]).toHaveAttribute('href', '/portfolio');
    const hero = container.querySelector('[data-case-cover] img');
    expect(hero).toHaveAttribute('src', item.coverImage);
    expect(hero).toHaveAttribute('fetchpriority', 'high');
    expect(container.querySelector('[data-case-gallery] img')).toHaveAttribute('loading', 'lazy');
    expect(container.querySelector('[data-case-gallery] a')).toHaveAttribute('href', item.galleryImages[0]);
  });

  it.each([
    ['brandbook', 'brandbook'], ['logo-design', 'logo'], ['packaging', 'packaging'],
    ['corporate-style', 'visual-identity'], ['naming', 'naming'], ['brand-strategy', 'brand-strategy'],
  ] as const)('links %s to its own localized price', (category, key) => {
    render(
      <PortfolioDetailClient project={{ ...item, category }} lang="ru" dictionary={{ ...uz.portfolio, ...uz.beforeAfter }} />,
    );
    expect(screen.getByRole('link', { name: uz.portfolio.priceLink })).toHaveAttribute('href', '/ru/narxlar#service-' + key);
  });

  it('does not render empty sections, and keeps the lead attributed to the case', () => {
    const listener = vi.fn();
    window.addEventListener('openContactModal', listener);
    const { container } = render(
      <PortfolioDetailClient project={{ ...item, galleryImages: [] }} lang="uz" dictionary={{ ...uz.portfolio, ...uz.beforeAfter }} />,
    );
    expect(container.querySelector('[data-case-gallery]')).toBeNull();
    expect(screen.queryByText(uz.salesFlow.caseScope)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: uz.salesFlow.cta }));
    expect(listener).toHaveBeenCalledTimes(1);
    expect((listener.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      section: 'case_study_detail_cta', source: 'portfolio_savod', ctaText: uz.salesFlow.cta, service: 'Brendbuk',
    });
    window.removeEventListener('openContactModal', listener);
  });

  it('retains both local and Portable Text case copy in the same article', () => {
    const body = [
      { heading: uz.salesFlow.caseScope, paragraph: uz.salesFlow.caseNote },
      { style: 'blockquote', children: [{ text: item.title }] },
    ];
    const { container } = render(
      <PortfolioDetailClient project={{ ...item, body }} lang="uz" dictionary={{ ...uz.portfolio, ...uz.beforeAfter }} />,
    );
    expect(screen.getByText(uz.salesFlow.caseNote)).toBeVisible();
    expect(container.querySelector('blockquote')).toHaveTextContent(item.title);
  });

  it('shows the approved pair in its own project without a redundant selector or self-link', () => {
    const cases = FALLBACK_COMPARISONS.filter(c => c.slug === item.slug);
    const { container } = render(<BeforeAfter lang="uz" dictionary={uz.beforeAfter} comparisons={cases} inProject />);
    expect(container.querySelector('[data-case="savod"]')).toBeInTheDocument();
    expect(container.querySelectorAll('.ba-frame')).toHaveLength(2);
    expect(container.querySelector('.ba-picker, .ba-tabs, a')).toBeNull();
  });

  it('keeps two distinct comparisons accessible on the Boyarin case', () => {
    const cases = FALLBACK_COMPARISONS.filter(c => c.slug === 'boyarin');
    const { container } = render(<BeforeAfter lang="uz" dictionary={uz.beforeAfter} comparisons={cases} inProject />);
    expect(screen.getAllByRole('tab')).toHaveLength(2);
    fireEvent.click(screen.getByRole('tab', { name: uz.beforeAfter.labels['boyarin-pack'] }));
    expect(container.querySelector('[data-case="boyarin-pack"]')).toBeVisible();
    expect(container.querySelector('a')).toBeNull();
  });
});
