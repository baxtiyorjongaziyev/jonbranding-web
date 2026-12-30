import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import { getDictionary } from '@/lib/dictionaries';
import AtHero from './at-hero';
import uz from '@/locales/uz.json';

vi.mock('next/image', async (importOriginal) => ({
  ...await importOriginal<typeof import('next/image')>(),
  default: ({ quality, fill: _fill, loader: _loader, alt = '', ...props }: any) => (
    <img alt={alt} {...props} data-quality={String(quality)} />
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
  it('keeps the full portfolio reachable if no projects were returned', () => {
    render(<AtHero lang="uz" dictionary={uz.atelier} onOpen={vi.fn()} />);
    expect(screen.getByRole('link', { name: uz.atelier.hero_secondary_cta })).toHaveAttribute('href', '/portfolio');
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it('presents two applications as a single project with a single high priority image', () => {
    render(<AtHero dictionary={uz.atelier} onOpen={vi.fn()} portfolioImages={[
      { name: 'Shirona', slug: 'shirona', src: '/front.webp', detail: '/bag.webp', year: '' },
    ]} />);
    const link = screen.getByRole('link', { name: 'Shirona' });
    expect(link.querySelectorAll('img')).toHaveLength(2);
    expect(link.querySelector('picture')).toBeNull();
    expect(link.querySelectorAll('img[fetchpriority="high"]')).toHaveLength(1);
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it('reserves the picture element for slides with separate mobile artwork', () => {
    render(<AtHero dictionary={uz.atelier} onOpen={vi.fn()} portfolioImages={[
      { name: 'SAVOD', slug: 'savod', src: '/images/cms/portfolio/savod/savod-sign.webp',
        mobileSrc: '/images/cms/portfolio/savod/savod-card.webp', year: '' },
    ]} />);
    const link = screen.getByRole('link', { name: 'SAVOD' });
    expect(link.querySelector('picture source')?.getAttribute('srcset')).toContain('savod-card.webp');
    expect(link.querySelectorAll('img')).toHaveLength(1);
  });

  it('renders one stable high-priority hero image at optimized quality', () => {
    render(
      <AtHero
        dictionary={uz.atelier}
        onOpen={vi.fn()}
        lang="uz"
        portfolioImages={[
          { src: '/first.webp', name: 'Birinchi', year: '2026' },
          { src: '/second.webp', name: 'Ikkinchi', year: '2025' },
        ]}
      />,
    );

    const images = screen.getByRole('link', { name: 'Birinchi 2026' }).querySelectorAll('img');
    expect(images).toHaveLength(1);
    expect(images[0]).toHaveAttribute('alt', '');
    expect(images[0]).toHaveAttribute('src', '/first.webp');
    expect(images[0]).toHaveAttribute('loading', 'eager');
    expect(images[0]).toHaveAttribute('fetchpriority', 'high');
    expect(images[0]).toHaveAttribute('data-quality', '75');
    expect(screen.getByRole('link', { name: 'Birinchi 2026' })).toHaveAttribute('href', '#ishlar');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(uz.atelier.hero_title);
  });
  it('waits for the visible image and page, then warms the next responsive variant before rotating', () => {
    vi.useFakeTimers();
    const warm = document.createElement('img');
    const image = vi.spyOn(window, 'Image').mockImplementation(function () { return warm; });
    const ready = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    try {
      render(<AtHero dictionary={uz.atelier} onOpen={vi.fn()} portfolioImages={[
        { src: '/first.jpg', name: 'First', year: '2026' },
        { src: '/large.jpg', name: 'Second', year: '2025' },
      ]} />);
      act(() => { vi.advanceTimersByTime(5000); });
      const first = screen.getByRole('link', { name: /First/ }).querySelector('img')!;
      fireEvent.load(first);
      expect(image).not.toHaveBeenCalled();
      ready.mockReturnValue('complete');
      fireEvent(window, new Event('load'));
      act(() => { vi.advanceTimersByTime(1999); });
      expect(image).not.toHaveBeenCalled();
      act(() => { vi.advanceTimersByTime(1); });
      expect(image).toHaveBeenCalledTimes(1);
      expect(warm.fetchPriority).toBe('low');
      expect(warm.sizes).toBe(first.getAttribute('sizes'));
      expect(warm.srcset).toContain('/_next/image?url=%2Flarge.jpg&w=750&q=75 750w');
      expect(warm.src).toContain('/_next/image?url=%2Flarge.jpg');

      hidden.mockReturnValue(true);
      fireEvent(document, new Event('visibilitychange'));
      act(() => { vi.advanceTimersByTime(5000); });
      expect(first).toBeInTheDocument();
      hidden.mockReturnValue(false);
      fireEvent(document, new Event('visibilitychange'));
      act(() => { vi.advanceTimersByTime(7500); });
      expect(screen.getByRole('link', { name: /Second/ }).querySelector('img')).toHaveAttribute('fetchpriority', 'auto');
    } finally {
      image.mockRestore();
      ready.mockRestore();
      hidden.mockRestore();
      vi.useRealTimers();
    }
  });
  it('saves the next image and rotation for when the project is in view', () => {
    vi.useFakeTimers();
    let visible!: (ratio: number) => void;
    const disconnect = vi.fn();
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        visible = ratio => callback([{ isIntersecting: ratio > 0, intersectionRatio: ratio }]);
      }
      observe() {}
      disconnect = disconnect;
    });
    const image = vi.spyOn(window, 'Image').mockImplementation(function () { return document.createElement('img'); });
    try {
      const view = render(<AtHero dictionary={uz.atelier} onOpen={vi.fn()} portfolioImages={[
        { src: '/a.jpg', name: 'First', year: '2026' },
        { src: '/b.jpg', name: 'Second', year: '2025' },
      ]} />);
      const link = screen.getByRole('link', { name: /First/ });
      fireEvent.load(link.querySelector('img')!);
      act(() => { visible(0.1); vi.advanceTimersByTime(5000); });
      expect(image).not.toHaveBeenCalled();
      act(() => { visible(0.7); vi.advanceTimersByTime(900); });
      act(() => { visible(0); vi.advanceTimersByTime(4000); });
      expect(image).not.toHaveBeenCalled();
      act(() => { visible(0.7); vi.advanceTimersByTime(2000); });
      expect(image).toHaveBeenCalledOnce();
      act(() => { visible(0); vi.advanceTimersByTime(5000); });
      expect(link).toHaveAccessibleName(/First/);
      act(() => { visible(1); vi.advanceTimersByTime(7500); });
      expect(link).toHaveAccessibleName(/Second/);
      view.unmount();
      expect(disconnect).toHaveBeenCalled();
    } finally {
      image.mockRestore();
      vi.unstubAllGlobals();
      vi.useRealTimers();
    }
  });
  it.each([
    ['uz', '/portfolio'],
    ['en', '/en/portfolio'],
    ['ru', '/ru/portfolio'],
    ['zh', '/zh/portfolio'],
  ] as const)('updates the case link with the slide in %s', async (lang, prefix) => {
    const { atelier } = await getDictionary(lang);
    render(<AtHero dictionary={atelier} onOpen={vi.fn()} lang={lang} portfolioImages={[
      { src: '/first.webp', name: 'Rash Milk', year: '2026', slug: 'rashmilk' },
      { src: '/second.webp', name: 'Shirona', year: '2025', slug: 'shirona' },
      { src: '/missing.webp', name: 'Missing', year: '' },
    ]} />);
    expect(screen.getByRole('link', { name: /Rash Milk/ })).toHaveAttribute('href', `${prefix}/rashmilk`);
    fireEvent.click(screen.getByRole('button', { name: atelier.hero_next }));
    expect(screen.getByRole('link', { name: /Shirona/ })).toHaveAttribute('href', `${prefix}/shirona`);
    fireEvent.click(screen.getByRole('button', { name: atelier.hero_next }));
    expect(screen.getByRole('link', { name: /Missing/ })).toHaveAttribute('href', '#ishlar');
    expect(screen.getByRole('button', { name: atelier.hero_play })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: atelier.hero_previous }));
    expect(screen.getByRole('link', { name: /Shirona/ })).toHaveAttribute('href', `${prefix}/shirona`);
  });

});
