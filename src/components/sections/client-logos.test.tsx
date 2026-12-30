import { renderToStaticMarkup } from 'react-dom/server';
import { act, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import ClientLogos from './client-logos';

it('sends one labelled copy of every responsive logo in the initial HTML', () => {
  const root = document.createElement('div');
  root.innerHTML = renderToStaticMarkup(<ClientLogos title="Clients" pauseLabel="Pause" resumeLabel="Resume" />);
  const images = Array.from(root.querySelectorAll<HTMLImageElement>('.client-logos-group:not(.client-logos-clone) img'));
  const clones = Array.from(root.querySelectorAll<HTMLImageElement>('.client-logos-clone img'));
  expect(images.length).toBeGreaterThan(10);
  expect(clones).toHaveLength(0);
  expect(images[0].alt).toBe('Rash Milk');
  expect(images[0].getAttribute('src')).toBe('/images/clients/rashmilk.svg');
  expect(images[0].hasAttribute('srcset')).toBe(false);
  for (const image of images) {
    expect(image.getAttribute('loading')).toBe('lazy');
    if (!image.src.startsWith('https://cdn.sanity.io/images/')) continue;
    expect(image.sizes).toBe('(max-width: 767px) 96px, 128px');
    const widths = image.srcset.split(', ').map(entry => {
      const [url, size] = entry.split(' ');
      const width = new URL(url).searchParams.get('w');
      expect(size).toBe(width + 'w');
      return Number(width);
    });
    expect(widths).toEqual([96, 128, 192, 256, 384, 512]);
  }
});

it('adds decorative copies on first view and keeps them when paused off screen', () => {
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
    const view = render(<ClientLogos title="Clients" pauseLabel="Pause" resumeLabel="Resume" />);
    const root = view.container;
    act(() => intersect(false));
    expect(root.querySelector('.client-logos-clone')).toBeNull();
    act(() => intersect(true));
    const images = root.querySelectorAll<HTMLImageElement>('.client-logos-group:not(.client-logos-clone) img');
    const clones = root.querySelectorAll<HTMLImageElement>('.client-logos-clone img');
    expect(clones).toHaveLength(images.length);
    images.forEach((image, i) => {
      expect(clones[i].alt).toBe('');
      expect(clones[i].src).toBe(image.src);
      expect(clones[i].srcset).toBe(image.srcset);
    });
    expect(root.querySelector('.client-logos')).toHaveAttribute('data-running', 'true');
    act(() => intersect(false));
    expect(root.querySelector('.client-logos')).toHaveAttribute('data-running', 'false');
    expect(root.querySelector('.client-logos-clone img')).toBe(clones[0]);
    view.unmount();
    expect(disconnect).toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
