import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AgencyFilm } from '@/components/atelier/agency-film';
import uz from '@/locales/uz.json';
import ProcessVideo from './process-video';

vi.mock('next/image', () => ({
  default: ({ fill: _fill, unoptimized: _unoptimized, alt = '', ...props }: any) => <img alt={alt} {...props} />,
}));

const t = uz.processVideo;
const props = { dictionary: t, lang: 'uz', close: uz.atelier.video_close } as const;

describe('Agency portfolio film', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })));
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [false, 'wide'],
    [true, 'portrait'],
  ] as const)('loads only the chosen MP4 on demand (phone %s)', (phone, format) => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: phone })));
    const { container } = render(<ProcessVideo {...props} />);
    const dialog = container.querySelector('dialog')!;
    dialog.showModal = vi.fn(() => { dialog.open = true; });

    expect(container.querySelector('iframe, video')).toBeNull();
    expect(screen.getByRole('img', { name: t.posterAlt })).toHaveAttribute('src', '/videos/agency/jon-portfolio-wide.webp');
    expect(container.querySelector('source')).toHaveAttribute('srcset', '/videos/agency/jon-portfolio-portrait.webp');
    expect(screen.getByRole('link', { name: t.portfolioLink })).toHaveAttribute('href', '/portfolio');
    const open = screen.getByRole('button', { name: t.shortLabel + ' 0:24' });
    expect(open).toHaveAccessibleDescription(t.play);
    fireEvent.click(open);

    const video = dialog.querySelector('video')!;
    expect(dialog.showModal).toHaveBeenCalledOnce();
    expect(video).toHaveAttribute('src', `/videos/agency/jon-portfolio-${format}.mp4`);
    expect(video).toHaveAttribute('poster', `/videos/agency/jon-portfolio-${format}.webp`);
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('controls');
    expect(dialog.classList.contains('review-player-wide')).toBe(!phone);
    fireEvent(dialog, new Event('close'));
    expect(container.querySelector('video')).toBeNull();
  });

  it('links to the localized portfolio on playback failure and retries on reopening', () => {
    const { container } = render(<AgencyFilm {...props} lang="en" compact />);
    expect(container.querySelector('picture')).toBeNull();
    const dialog = container.querySelector('dialog')!;
    dialog.showModal = vi.fn(() => { dialog.open = true; });
    const open = screen.getByRole('button', { name: t.shortLabel + ' 0:24' });
    expect(open).toHaveAccessibleDescription(t.play);
    fireEvent.click(open);
    fireEvent.error(dialog.querySelector('video')!);
    expect(screen.getByRole('alert')).toHaveTextContent(t.videoError);
    expect(screen.getByRole('link', { name: t.portfolioLink })).toHaveAttribute('href', '/en/portfolio');
    fireEvent(dialog, new Event('close'));
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })));
    fireEvent.click(open);
    expect(dialog.querySelector('video')).toHaveAttribute('src', '/videos/agency/jon-portfolio-portrait.mp4');
  });
});
