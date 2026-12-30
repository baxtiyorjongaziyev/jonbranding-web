import type { ComponentProps } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import uz from '@/locales/uz.json';
import { portfolioCard } from '@/lib/portfolio-card';
import PortfolioListClient from './portfolio-list-client';

vi.mock('next/image', () => ({ default: () => null }));

const dictionary = {
  title: uz.header.portfolio,
  filterLabel: uz.header.services,
  filters: uz.atelier.gallery_filters,
  ctaTitle: 'Biznesingizga ham shunday ko‘rinish kerakmi?',
  ctaText: 'Bepul.',
  ctaButton: '20 daqiqalik bepul maslahat',
};

type Projects = ComponentProps<typeof PortfolioListClient>['projects'];

const projects = (count: number): Projects =>
  Array.from({ length: count }, (_, i) => ({
    title: `Keys ${i}`,
    slug: `keys-${i}`,
    category: 'logo-design',
    coverImage: '/images/cover.jpg',
    logoAnimation: undefined,
  }));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

describe('portfolio list call to action', () => {
  it('offers a consultation inside a long list and at its end', () => {
    const { container } = render(<PortfolioListClient projects={projects(14)} lang="uz" dictionary={dictionary} />);
    expect(container.querySelector('[data-portfolio-cta="grid"]')).not.toBeNull();
    expect(container.querySelector('[data-portfolio-cta="end"]')).not.toBeNull();
  });

  it('stays out of the way for a short filtered list', () => {
    const { container } = render(<PortfolioListClient projects={projects(3)} lang="uz" dictionary={dictionary} />);
    expect(container.querySelector('[data-portfolio-cta]')).toBeNull();
  });

  it('opens the consultation form with the portfolio as the source', () => {
    const listener = vi.fn();
    window.addEventListener('openContactModal', listener);
    render(<PortfolioListClient projects={projects(7)} lang="uz" dictionary={dictionary} />);
    fireEvent.click(screen.getByRole('button', { name: dictionary.ctaButton }));
    expect(listener).toHaveBeenCalledTimes(1);
    expect((listener.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      source: 'portfolio_list',
      intent: 'consultation',
    });
    window.removeEventListener('openContactModal', listener);
  });
});


describe('portfolio gallery', () => {
  it('filters immediately but only writes the last selection during a burst', () => {
    window.history.replaceState(null, '', '/portfolio?utm_source=ref#portfolio');
    const data = projects(3);
    data[1].category = 'packaging';
    const { container } = render(<PortfolioListClient projects={data} lang="uz" dictionary={dictionary} />);
    const picker = screen.getByRole('combobox');
    vi.useFakeTimers();
    const replace = vi.spyOn(window.history, 'replaceState');
    try {
      for (const value of ['packaging', 'all', 'logo-design', 'all', 'packaging']) {
        fireEvent.change(picker, { target: { value } });
        expect(picker).toHaveValue(value);
      }
      expect(container.querySelectorAll('[data-work-card]')).toHaveLength(1);
      expect(replace).toHaveBeenCalledTimes(2);
      vi.advanceTimersByTime(600);
      expect(replace).toHaveBeenCalledTimes(3);
      expect(window.location.search + window.location.hash).toBe('?utm_source=ref&category=packaging#portfolio');
    } finally {
      replace.mockRestore();
      vi.useRealTimers();
    }
  });

  it('cancels a pending filter write when navigating away', () => {
    const data = projects(2);
    data[0].category = 'packaging';
    const { unmount } = render(<PortfolioListClient projects={data} lang="uz" dictionary={dictionary} />);
    const picker = screen.getByRole('combobox');
    vi.useFakeTimers();
    try {
      for (const value of ['packaging', 'all', 'logo-design']) {
        fireEvent.change(picker, { target: { value } });
      }
      unmount();
      vi.advanceTimersByTime(800);
      expect(window.location.search).toBe('');
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps filtering when the browser limits history updates', () => {
    const data = projects(2);
    data[0].category = 'packaging';
    render(<PortfolioListClient projects={data} lang="uz" dictionary={dictionary} />);
    const replace = vi.spyOn(window.history, 'replaceState').mockImplementationOnce(() => {
      throw new DOMException('History update unavailable', 'SecurityError');
    });
    try {
      fireEvent.change(screen.getByRole('combobox'), { target: { value: 'packaging' } });
      expect(screen.getByRole('link')).toHaveAttribute('href', '/portfolio/keys-0');
    } finally {
      replace.mockRestore();
    }
  });
  it('keeps the published order and links the entire card directly to the localized case', () => {
    const data = projects(12);
    const { container } = render(<PortfolioListClient projects={data} lang="en" dictionary={dictionary} />);
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(data.map((p) => '/en/portfolio/' + p.slug));
    expect(links[0].querySelector('h2')?.textContent).toBe('Keys 0');
    expect(links[0].querySelector('button')).toBeNull();
    expect(container.querySelector('[data-portfolio-cta="grid"]')?.previousElementSibling?.children.length).toBe(10);
  });

  it('synchronizes the small-screen selector and buttons without losing campaign or hash', () => {
    window.history.replaceState(null, '', '/portfolio?utm_source=ref#portfolio');
    const data = projects(3);
    data[1].category = 'packaging';
    render(<PortfolioListClient projects={data} lang="uz" dictionary={dictionary} />);
    const picker = screen.getByRole('combobox', { name: dictionary.filterLabel });
    expect(screen.getAllByRole('option')).toHaveLength(3);
    fireEvent.change(picker, { target: { value: 'packaging' } });
    expect(screen.getByRole('link').getAttribute('href')).toBe('/portfolio/keys-1');
    expect(screen.getByRole('button', { name: dictionary.filters.packaging }).getAttribute('aria-pressed')).toBe('true');
    expect(window.location.search).toBe('?utm_source=ref&category=packaging');
    fireEvent.click(screen.getByRole('button', { name: dictionary.filters.all }));
    expect(screen.getAllByRole('link')).toHaveLength(3);
    expect(window.location.search + window.location.hash).toBe('?utm_source=ref#portfolio');
  });

  it('restores a linked category and falls back to the complete list if it disappears', () => {
    const data = projects(4);
    data[0].category = 'naming';
    window.history.replaceState(null, '', '/portfolio?category=naming');
    const { rerender } = render(<PortfolioListClient projects={data} lang="uz" dictionary={dictionary} />);
    expect(screen.getByRole('link').getAttribute('href')).toBe('/portfolio/keys-0');
    rerender(<PortfolioListClient projects={data.slice(1)} lang="uz" dictionary={dictionary} />);
    expect(screen.getAllByRole('link')).toHaveLength(3);
  });

  it('only substitutes a reviewed pair of published assets and drops gallery data', () => {
    const cdn = 'https://cdn.sanity.io/images/h6ymmj0v/production/';
    const original = cdn + '9b81cb7b4c2a3c472bfa3653963fd4e8348670db-7680x4320.png?w=1000';
    const alternate = cdn + 'baae7228bb7cd96901e2474ae722fe59abc6705a-7680x4320.png?w=1200';
    const record = { ...projects(1)[0], client: 'Feel It', slug: 'feel-it', coverImage: original, galleryImages: [alternate] };
    expect(portfolioCard(record).coverImage).toBe(alternate);
    expect(portfolioCard(record)).not.toHaveProperty('galleryImages');
    expect(portfolioCard({ ...record, galleryImages: [] }).coverImage).toBe(original);
    expect(portfolioCard({ ...record, coverImage: '/new.webp' }).coverImage).toBe('/new.webp');
    expect(portfolioCard({ ...record, slug: 'other' }).coverImage).toBe(original);
  });

  it('keeps a replacement cover uncropped even when the old artwork is still in the gallery', () => {
    const reviewed = 'https://cdn.sanity.io/images/h6ymmj0v/production/3f388459ff0a421bc3fd625bc0005c47dfee3a09-1920x1080.jpg?w=1000';
    const item = { ...projects(1)[0], slug: 'fadak-market', client: 'Fadak Market', coverImage: reviewed };
    const card = portfolioCard(item);
    expect(new URL(card.coverImage).searchParams.get('rect')).toBe('124,246,1750,702');
    expect(card.wide).toBe(true);
    const newer = portfolioCard({ ...item, coverImage: '/new.webp', galleryImages: [reviewed] });
    expect(newer.coverImage).toBe('/new.webp');
    expect(newer.wide).toBeUndefined();
  });

  it('lets Studio select an independent cover, crop and focus without shipping image metadata', () => {
    const item = {
      ...projects(1)[0], client: 'Fadak Market', slug: 'fadak-market',
      listCover: {
        asset: { _ref: 'image-3f388459ff0a421bc3fd625bc0005c47dfee3a09-1920x1080-jpg' },
        crop: { left: .1, right: .1, top: .2, bottom: .1 },
        hotspot: { x: .3, y: .55, width: .2, height: .1 },
      },
    };
    const result = portfolioCard(item);
    expect(new URL(result.coverImage).searchParams.get('rect')).toBe('192,216,1536,756');
    expect(result.position).toBe('25% 50%');
    expect(result.wide).toBeUndefined();
    expect(result).not.toHaveProperty('listCover');
    expect(item.coverImage).toBe('/images/cover.jpg');
    const whole = portfolioCard({ ...item, listCover: { ...item.listCover, contain: true, wide: true } });
    expect(whole.contain).toBe(true);
    expect(whole.wide).toBe(true);
    expect(whole.position).toBeUndefined();
  });

  it('retains the original if a Studio thumbnail reference is incomplete', () => {
    const item = { ...projects(1)[0], client: 'Fadak Market', listCover: { asset: { _ref: '' } } };
    expect(portfolioCard(item).coverImage).toBe(item.coverImage);
    expect(portfolioCard({ ...item, listCover: null }).coverImage).toBe(item.coverImage);
  });

  it('allocates room for a wide image without changing reading order', () => {
    const data = projects(2);
    data[1].wide = true;
    render(<PortfolioListClient projects={data} lang="uz" dictionary={dictionary} />);
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.dataset.workCard)).toEqual(['keys-0', 'keys-1']);
    expect(links.map((link) => link.dataset.shape)).toEqual(['narrow', 'wide']);
  });

  it('balances the final six cards across complete rows', () => {
    render(<PortfolioListClient projects={projects(16)} lang="uz" dictionary={dictionary} />);
    const tail = screen.getAllByRole('link').slice(-6);
    expect(tail.every((link) => link.dataset.shape === 'third')).toBe(true);
  });
});
