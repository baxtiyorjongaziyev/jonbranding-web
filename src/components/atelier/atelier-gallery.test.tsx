import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ATGallery } from './atelier-sections';
import uz from '@/locales/uz.json';

vi.mock('next/image', () => ({
  default: ({ alt, loading, priority }: { alt: string; loading?: 'lazy' | 'eager'; priority?: boolean }) =>
    <img alt={alt} loading={loading} data-priority={String(Boolean(priority))} />,
}));
vi.mock('next/link', () => ({
  default: ({ children, prefetch, ...props }: any) => <a {...props} data-prefetch={prefetch}>{children}</a>,
}));

describe('home portfolio filters', () => {
  it('keeps links and no-script covers, then loads artwork when its tile approaches', () => {
    const gallery = <ATGallery lang="uz" dictionary={uz.atelier} onOpen={vi.fn()} projects={[
      { _id: '1', title: 'IT mahsulot', slug: 'it', client: 'IT', category: 'logo-design', coverImage: '/it.png' },
    ]} />;
    expect(renderToStaticMarkup(gallery)).toContain('<noscript><img');
    let intersect!: (visible: boolean) => void;
    const disconnect = vi.fn();
    vi.stubGlobal('IntersectionObserver', class {
      constructor(notify: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        intersect = isIntersecting => notify([{ isIntersecting }]);
      }
      observe() {}
      disconnect = disconnect;
    });
    try {
      const view = render(gallery);
      const links = screen.getAllByRole('link');
      expect(links.every(link => link.dataset.prefetch === 'false')).toBe(true);
      expect(screen.getByRole('link', { name: /IT mahsulot/ })).toHaveAttribute('href', '/portfolio/it');
      act(() => intersect(false));
      expect(screen.queryByRole('img')).toBeNull();
      act(() => intersect(true));
      expect(screen.getByRole('img')).toHaveAttribute('loading', 'lazy');
      expect(disconnect).toHaveBeenCalled();
      view.unmount();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('filters by recorded service, without assigning unknown industries to food', () => {
    render(<ATGallery lang="uz" dictionary={uz.atelier} onOpen={vi.fn()} projects={[
      { _id: '1', title: 'IT mahsulot', slug: 'it', client: 'IT', category: 'logo-design', coverImage: '/it.png' },
      { _id: '2', title: 'Sut qadog‘i', slug: 'milk', client: 'Sut', category: 'packaging', coverImage: '/milk.png' },
    ]} />);
    expect(screen.getAllByRole('link').filter((link) => link.classList.contains('gal-tile'))).toHaveLength(2);
    expect(screen.getAllByRole('img')).toHaveLength(2);
    for (const image of screen.getAllByRole('img')) {
      expect(image).toHaveAttribute('loading', 'lazy');
      expect(image).toHaveAttribute('data-priority', 'false');
    }
    fireEvent.click(screen.getByRole('button', { name: 'Qadoq' }));
    expect(screen.queryByText('IT mahsulot')).toBeNull();
    expect(screen.getByText('Sut qadog‘i')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Qadoq' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByRole('button', { name: 'Oziq-ovqat' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Hammasi' }));
    expect(screen.getByText('IT mahsulot')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Barcha loyihalarni ko‘rish' }).getAttribute('href')).toBe('/portfolio');
  });
});
