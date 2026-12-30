import { fireEvent, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { FALLBACK_COMPARISONS } from '@/lib/comparison-fallbacks';
import media from '@/data/review-media.json';
import uz from '@/locales/uz.json';
import BeforeAfter from '../sections/before-after';
import { ATQuotes } from './at-quotes';

function fromServer(markup: string) {
  const container = document.createElement('div');
  container.innerHTML = markup;
  document.body.appendChild(container);
  return container;
}

describe('first action on streamed media', () => {
  it('reserves the comparison controls until they can accept the first tap', () => {
    const pairs = FALLBACK_COMPARISONS.slice(0, 2);
    const ui = <BeforeAfter dictionary={uz.beforeAfter} lang="uz" comparisons={pairs} />;
    const container = fromServer(renderToString(ui));
    const controls = container.querySelectorAll('.ba-picker button, .ba-picker select, .ba-tabs button, .ba-frame');
    expect(controls).toHaveLength(7);
    controls.forEach(control => expect(control).toBeDisabled());
    expect(container.querySelector('a[href]')).toBeTruthy();
    render(ui, { container, hydrate: true });
    controls.forEach(control => expect(control).toBeEnabled());
    fireEvent.click(container.querySelector('.ba-picker button:last-child')!);
    expect(container.querySelector('.ba-picker select')).toHaveValue(pairs[1].id);
  });

  it('renders the cover without media and accepts a single tap after hydration', () => {
    const clip = media.find(item => item.id === 'sherbek-muborak-davra')!;
    const { sherbek: name, projects: company } = uz.channelReviews;
    const ui = <ATQuotes dictionary={uz.atelier} titles={uz.reviewsPage} lang="uz" testimonials={[{
      _id: clip.id, name, company, quote: '', imageHint: name, avatar: name[0],
      image: clip.cover, videoFileUrl: clip.video, roundVideo: true,
    }]} />;
    const container = fromServer(renderToString(ui));
    const open = container.querySelector('.review-round-cover')!;
    expect(open).toBeDisabled();
    expect(open.querySelector('img')).toHaveAttribute('src', clip.cover);
    expect(open.querySelector('picture source')?.getAttribute('srcset')).toMatch(/^\/images\/testimonials\/small\/.+\.webp$/);
    expect(container.querySelector('iframe, video')).toBeNull();
    render(ui, { container, hydrate: true });
    const dialog = container.querySelector('dialog')!;
    dialog.showModal = vi.fn();
    expect(open).toBeEnabled();
    fireEvent.click(open);
    expect(dialog.showModal).toHaveBeenCalledOnce();
    const still = container.querySelector('dialog .review-round-poster img');
    expect(still).toHaveAttribute('src', open.querySelector('img')!.getAttribute('src'));
    expect(container.querySelector('dialog .review-round-poster source')).toBeNull();
    expect(container.querySelector('dialog .review-play')).toBeNull();
    const frame = container.querySelector('.review-round-frame')!;
    expect(frame.getAttribute('src')).not.toContain(encodeURIComponent(clip.cover));
    fireEvent(dialog, new Event('close'));
    expect(container.querySelector('.review-round-poster, .review-round-frame')).toBeNull();
  });
});
