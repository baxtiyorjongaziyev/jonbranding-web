import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import ClientLogos from './client-logos';

it('keeps logo labels, resolution choices and identical decorative copies without full-screen variants', () => {
  const root = document.createElement('div');
  root.innerHTML = renderToStaticMarkup(<ClientLogos title="Clients" pauseLabel="Pause" resumeLabel="Resume" />);
  const images = Array.from(root.querySelectorAll<HTMLImageElement>('.client-logos-group:not(.client-logos-clone) img'));
  const clones = Array.from(root.querySelectorAll<HTMLImageElement>('.client-logos-clone img'));
  expect(images.length).toBeGreaterThan(10);
  expect(clones).toHaveLength(images.length);
  expect(images[0].alt).toBe('Rash Milk');
  expect(images[0].getAttribute('src')).toBe('/images/clients/rashmilk.svg');
  expect(images[0].hasAttribute('srcset')).toBe(false);
  for (const [i, image] of images.entries()) {
    expect(clones[i].alt).toBe('');
    expect(clones[i].src).toBe(image.src);
    expect(clones[i].srcset).toBe(image.srcset);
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
