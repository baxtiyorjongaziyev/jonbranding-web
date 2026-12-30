import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { staticTestimonials } from '@/lib/static-data';
import ReviewsClient from '@/app/[lang]/otzivlar/reviews-client';
import media from '@/data/review-media.json';
import { ReviewEntries, reviewGroups } from './review-media';
import uz from '@/locales/uz.json';
import ru from '@/locales/ru.json';
import { ATQuotes } from './atelier-sections';

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
describe('homepage testimonials in restricted browser storage', () => {
  it('continues rendering and fetching when sessionStorage is blocked', async () => {
    vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('Blocked', 'SecurityError'); });
    const fetch = vi.fn().mockResolvedValue({ json: async () => ({ testimonials: [] }) });
    vi.stubGlobal('fetch', fetch);
    render(<ATQuotes lang="uz" dictionary={uz.atelier} titles={uz.reviewsPage} />);
    expect(screen.getByText(uz.atelier.quotes_title)).toBeInTheDocument();
    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/testimonials?lang=uz'));
  });
  it('uses the supplied CMS snapshot without requesting the Worker', () => {
    vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} });
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    render(<ATQuotes lang="uz" dictionary={uz.atelier} titles={uz.reviewsPage} testimonials={[]} />);
    expect(screen.getByText(uz.atelier.quotes_title)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
});

it('labels the shared testimonial section in Russian', () => {
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} });
  render(<ATQuotes lang="ru" dictionary={ru.atelier} titles={ru.reviewsPage} testimonials={[]} />);
  expect(screen.getByRole('heading', { name: ru.atelier.quotes_title })).toBeInTheDocument();
  expect(screen.queryByText('Sharhlar', { exact: true })).not.toBeInTheDocument();
});

describe('review media', () => {
  const clips = staticTestimonials
    .filter(item => item.videoUrl?.startsWith('/videos/'))
    .map(item => ({ ...item, roundVideo: media.find(entry => entry.video === item.videoUrl)?.round === true }));

  it('keeps CMS order within separate rows and respects a change of shape', () => {
    const props = { lang: 'uz' as const, dictionary: uz.atelier, titles: uz.reviewsPage };
    const { container, rerender } = render(<ATQuotes {...props} testimonials={clips} />);
    const names = (id: string) => Array.from(
      container.querySelectorAll(`#${id}-sharhlar .review-name`), node => node.textContent,
    );
    expect(container.querySelectorAll('.review-rail')).toHaveLength(2);
    expect(names('aylana')).toEqual(clips.filter(item => item.roundVideo).map(item => item.name));
    expect(names('video')).toEqual(clips.filter(item => !item.roundVideo).map(item => item.name));
    rerender(<ATQuotes {...props} testimonials={clips.map(item => ({ ...item, roundVideo: false }))} />);
    expect(container.querySelector('#aylana-sharhlar')).toBeNull();
    expect(names('video')).toEqual(clips.map(item => item.name));
  });

  it('links each video format to its own section and omits empty formats', () => {
    const props = {
      lang: 'ru' as const, dictionary: ru.reviewsPage, controls: ru.atelier.roundVideo, close: ru.atelier.video_close,
    };
    const { container, rerender } = render(<ReviewsClient {...props} testimonials={clips} />);
    const rounds = clips.filter(item => item.roundVideo);
    expect(container.querySelector('nav a[href="#aylana"]')).toHaveTextContent(`${ru.reviewsPage.round} ${rounds.length}`);
    expect(container.querySelector('nav a[href="#video"]')).toHaveTextContent(ru.reviewsPage.video);
    expect(container.querySelectorAll('#aylana .review-round-cover')).toHaveLength(rounds.length);
    expect(container.querySelector('#video .review-round-cover, #aylana .review-cover:not(.review-round-cover)')).toBeNull();
    rerender(<ReviewsClient {...props} testimonials={rounds} />);
    expect(container.querySelectorAll('nav a')).toHaveLength(1);
    expect(container.querySelector('#video, #audio, #text')).toBeNull();
  });

  it('keeps original media and excludes editorial summaries from written reviews', () => {
    const { videos: groups, audio, text } = reviewGroups(staticTestimonials, uz.reviewsPage);
    const videos = groups.flatMap(group => group.items);
    expect(videos.map(item => item.name)).toEqual(
      staticTestimonials.filter(item => item.videoUrl || item.videoFileUrl).map(item => item.name),
    );
    expect(videos.every(item => !item.quote)).toBe(true);
    expect(audio.map(item => item.name)).toEqual(
      staticTestimonials.filter(item => item.audioUrl || item.audioFileUrl).map(item => item.name),
    );
    expect(text.every(item => item.quote && !/Azel Shoes|Sunnah Products/i.test(item.company))).toBe(true);
    expect(text.length).toBeGreaterThan(0);
  });

  it('retains the Vimeo privacy hash and removes the player on close', () => {
    const item = staticTestimonials.find(item => item.videoUrl?.includes('?h='))!;
    const { container } = render(<ATQuotes lang="uz" dictionary={uz.atelier} titles={uz.reviewsPage} testimonials={[item]} />);
    const dialog = container.querySelector('dialog')!;
    dialog.showModal = vi.fn();
    expect(container.querySelector('iframe')).toBeNull();
    fireEvent.click(container.querySelector('.review-cover')!);
    const url = new URL(container.querySelector('iframe')!.src);
    expect(url.hostname).toBe('player.vimeo.com');
    expect(url.searchParams.get('h')).toBe(new URL(item.videoUrl!).searchParams.get('h'));
    expect(url.searchParams.get('dnt')).toBe('1');
    fireEvent(dialog, new Event('close'));
    expect(container.querySelector('iframe')).toBeNull();
  });

  it('attaches only the requested recording and offers a retry after failure', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const voices = staticTestimonials.filter(item => item.audioUrl);
    const [voice] = voices;
    const items = voices.map(item => ({ ...item, audioMp3Url: item.audioUrl!.replace(/\.ogg$/, '.mp3') }));
    const { listen } = uz.reviewsPage;
    const { retry } = uz.atelier.roundVideo;
    const { container } = render(<ReviewEntries items={items} playing={{ current: null }} listen={listen} retry={retry} />);
    expect(container.querySelector('audio[src], audio source')).toBeNull();
    const seconds = voice.durationSeconds;
    const duration = seconds ? ' ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') : '';
    const button = screen.getByRole('link', { name: `${listen}${duration} · ${voice.name}` });
    expect(button).toHaveAttribute('href', items[0].audioMp3Url);
    fireEvent.click(button);
    expect(play).toHaveBeenCalledOnce();
    const files = container.querySelectorAll('audio source');
    expect(files).toHaveLength(2);
    expect(files[0]).toHaveAttribute('src', voice.audioUrl);
    expect(files[1]).toHaveAttribute('src', items[0].audioMp3Url);
    fireEvent.error(files[0]);
    expect(container.querySelector('audio source')).toBeTruthy();
    fireEvent.error(files[1]);
    fireEvent.click(screen.getByRole('link', { name: `${retry} · ${voice.name}` }));
    expect(play).toHaveBeenCalledTimes(2);
  });

  it('pauses a playing voice review when switching to a native video', () => {
    const voice = staticTestimonials.find(item => item.audioUrl)!;
    const video = staticTestimonials.find(item => item.videoUrl?.startsWith('/videos/'))!;
    const { container } = render(<ATQuotes lang="uz" dictionary={uz.atelier} titles={uz.reviewsPage} testimonials={[video, voice]} />);
    const dialog = container.querySelector('dialog')!;
    dialog.showModal = vi.fn();
    fireEvent.click(screen.getByRole('button', { name: uz.atelier.reviews_more }));
    const audio = container.querySelector('audio')!;
    const pause = vi.spyOn(audio, 'pause').mockImplementation(() => {});
    fireEvent.play(audio);
    fireEvent.click(container.querySelector('.review-cover')!);
    expect(pause).toHaveBeenCalledOnce();
    expect(dialog.querySelector('video')).toHaveAttribute('src', video.videoUrl);
    expect(dialog.querySelector('iframe')).toBeNull();
  });
});
