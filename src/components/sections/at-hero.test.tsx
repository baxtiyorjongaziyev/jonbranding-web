import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import { getDictionary } from '@/lib/dictionaries';
import AtHero from './at-hero';

vi.mock('next/image', () => ({
  default: ({ priority, quality, fill: _fill, alt = '', ...props }: any) => (
    <img alt={alt} {...props} data-priority={String(Boolean(priority))} data-quality={String(quality)} />
  ),
}));

it.each(locales)('describes the free consultation and opens it from the hero in %s', async lang => {
  const dict = await getDictionary(lang);
  const open = vi.fn();
  render(<AtHero lang={lang} dictionary={dict.atelier} onOpen={open} />);
  const trigger = screen.getByRole('button', { name: dict.atelier.hero_primary_cta });
  expect(trigger).toHaveAccessibleDescription(dict.salesFlow.freeOffers.consultationNote);
  expect(dict.salesFlow.freeOffers.consultationNote).toContain(dict.salesFlow.freeOffers.price);
  fireEvent.click(trigger);
  expect(open).toHaveBeenCalledOnce();
});

describe('AtHero LCP media', () => {
  it('removes the showcase and controls when the last featured case is unpublished', () => {
    const onOpen = vi.fn();
    const { rerender } = render(<AtHero onOpen={onOpen} portfolioImages={[
      { src: '/first.webp', name: 'Rash Milk', year: '2026', slug: 'rashmilk' },
    ]} />);
    expect(screen.getByRole('link', { name: /Rash Milk/ })).toBeInTheDocument();
    rerender(<AtHero onOpen={onOpen} portfolioImages={[]} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Keyslar slayderi')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Premium brend/ })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('renders one stable preloaded hero image at optimized quality', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(
      <AtHero
        onOpen={vi.fn()}
        lang="uz"
        portfolioImages={[
          { src: '/first.webp', name: 'Birinchi', year: '2026' },
          { src: '/second.webp', name: 'Ikkinchi', year: '2025' },
        ]}
      />,
    );

    const snowfall = screen.getByTestId('home-snowfall');
    expect(snowfall).toHaveAttribute('aria-hidden', 'true');
    expect(snowfall.children).toHaveLength(10);

    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(1);
    expect(images[0]).toHaveAttribute('src', '/first.webp');
    expect(images[0]).toHaveAttribute('data-priority', 'true');
    expect(images[0]).toHaveAttribute('data-quality', '85');
    expect(screen.getByRole('link', { name: /Premium brend: Birinchi/ })).toHaveAttribute('href', '#ishlar');
    expect(screen.getByText('aslida')).toBeInTheDocument();
    expect(screen.queryByText('aslida*')).not.toBeInTheDocument();
  });
  it.each([
    ['uz', '/portfolio'],
    ['en', '/en/portfolio'],
    ['ru', '/ru/portfolio'],
    ['zh', '/zh/portfolio'],
  ])('updates the case link with the slide in %s', (lang, prefix) => {
    render(<AtHero onOpen={vi.fn()} lang={lang} portfolioImages={[
      { src: '/first.webp', name: 'Rash Milk', year: '2026', slug: 'rashmilk' },
      { src: '/second.webp', name: 'Shirona', year: '2025', slug: 'shirona' },
      { src: '/missing.webp', name: 'Missing', year: '' },
    ]} />);
    expect(screen.getByRole('link', { name: /Rash Milk/ })).toHaveAttribute('href', `${prefix}/rashmilk`);
    fireEvent.click(screen.getByRole('button', { name: /Shirona keysiga/ }));
    expect(screen.getByRole('link', { name: /Shirona/ })).toHaveAttribute('href', `${prefix}/shirona`);
    fireEvent.click(screen.getByRole('button', { name: /Missing keysiga/ }));
    expect(screen.getByRole('link', { name: /Missing/ })).toHaveAttribute('href', '#ishlar');
  });

});
