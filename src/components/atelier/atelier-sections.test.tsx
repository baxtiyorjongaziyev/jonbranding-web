import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { staticTestimonials } from '@/lib/static-data';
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
    render(<ATQuotes lang="uz" dictionary={uz.atelier} />);
    expect(screen.getByText(uz.atelier.quotes_title)).toBeInTheDocument();
    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/testimonials?lang=uz'));
  });
  it('uses the supplied CMS snapshot without requesting the Worker', () => {
    vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} });
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    render(<ATQuotes lang="uz" dictionary={uz.atelier} testimonials={[]} />);
    expect(screen.getByText(uz.atelier.quotes_title)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
});

it('labels the shared testimonial section in Russian', () => {
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} });
  render(<ATQuotes lang="ru" dictionary={ru.atelier} testimonials={[]} />);
  expect(screen.getByRole('heading', { name: ru.atelier.quotes_title })).toBeInTheDocument();
  expect(screen.queryByText('Sharhlar', { exact: true })).not.toBeInTheDocument();
});

describe('review media', () => {
  it('keeps original media and excludes editorial summaries from written reviews', () => {
    const { videos, audio, text } = reviewGroups(staticTestimonials);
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
    const { container } = render(<ATQuotes lang="uz" dictionary={uz.atelier} testimonials={[item]} />);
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
    const button = screen.getByRole('link', { name: `${listen} · ${voice.name}` });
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
    const { container } = render(<ATQuotes lang="uz" dictionary={uz.atelier} testimonials={[video, voice]} />);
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
