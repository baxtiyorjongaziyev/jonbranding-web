import { existsSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { sanityFetch } from '@/sanity/lib/client';
import { fetchTestimonials } from './testimonials';

vi.mock('@/sanity/lib/client', () => ({
  SANITY_TAGS: { all: 'all', testimonials: 'testimonials' }, sanityFetch: vi.fn(),
}));

describe('published testimonial media', () => {
  it.each(['uz','ru','en','zh'])('groups both sets of channel clips by customer in %s', async (lang) => {
    vi.mocked(sanityFetch).mockResolvedValue([]);
    const items = await fetchTestimonials(lang);
    const clips = items.filter((item) => item.videoFileUrl?.includes('sherbek-muborak-davra'));
    expect(clips).toHaveLength(1);
    const tulqin = items.filter(item => /tulqin|qadoq-patent/.test(item.videoFileUrl || ''));
    expect(tulqin).toHaveLength(1);
    expect(tulqin[0]).toMatchObject({
      videoFileUrl: '/videos/testimonials/tulqin-xolmirzayev-qadoq.mp4',
      image: '/images/testimonials/covers/tulqin-xolmirzayev.jpg',
      roundVideo: true, durationSeconds: 47,
    });
    const written = items.find((item) => item._id === 'mohim-pardalari');
    expect(written?.quote).toBeTruthy();
    expect(written?.image).toBe('/images/testimonials/covers/mohim-pardalari.jpg');
    expect(items.filter((item) => item.roundVideo)).toHaveLength(5);
    const voices = items.filter((item) => item.audioUrl);
    expect(voices).toHaveLength(3);
    for (const voice of voices) {
      expect(voice.audioMp3Url).toBe(voice.audioUrl!.replace(/\.ogg$/, '.mp3'));
      expect(existsSync('public' + voice.audioMp3Url)).toBe(true);
    }
    for (const src of ['den-aroma', 'hikmatulloh-toxirov-cover', 'sherzod-beknazarov']) {
      expect(items.some((item) => item.image === `/images/testimonials/${src}.webp`)).toBe(true);
    }
    for (const item of items) {
      if (item.image?.startsWith('/')) expect(existsSync('public' + item.image)).toBe(true);
      if (item.videoFileUrl?.startsWith('/')) expect(existsSync('public' + item.videoFileUrl)).toBe(true);
    }
  });

  it('joins only the two visible original recordings and preserves editorial changes', async () => {
    const first = {
      _id: 'testimonial-tulqin-xolmirzayev', name: 'Tulqin Xolmirzayev',
      videoUrl: '/videos/testimonials/tulqin-xolmirzayev.mp4', videoShape: 'round',
      videoFileId: 'file-0ec03f9ae603024e9a518f2d5862dd13bca0c94b-mp4',
      videoFileUrl: 'https://cdn.sanity.io/files/h6ymmj0v/production/0ec03f9ae603024e9a518f2d5862dd13bca0c94b.mp4',
    };
    const second = { _id: 'qadoq-patent', company: 'Logotip va qutilar dizayni', videoUrl: '/videos/testimonials/qadoq-patent.mp4', videoShape: 'round' };
    const other = { _id: 'mohim-pardalari', name: 'Mohim' };
    const read = async (items: unknown[]) => {
      vi.mocked(sanityFetch).mockResolvedValue({ managed: true, items });
      return fetchTestimonials('uz');
    };
    const combined = await read([second, other, first]);
    expect(combined.map(row => row._id)).toEqual([first._id, other._id]);
    expect(combined[0]).toMatchObject({ name: first.name, company: second.company, durationSeconds: 47 });
    expect(await read([first, { ...second, hidden: true }])).toMatchObject([{ videoFileUrl: first.videoUrl, durationSeconds: 21 }]);
    expect(await read([second])).toMatchObject([{ videoFileUrl: second.videoUrl, durationSeconds: 26 }]);
    const replacement = { ...second, videoFileId: 'new-upload', videoFileUrl: '/videos/changed.mp4' };
    expect((await read([first, replacement])).map(row => row.videoFileUrl)).toEqual([first.videoUrl, replacement.videoFileUrl]);
  });

  it('drops the previous MP3 when the recording is replaced in Studio', async () => {
    const original = {
      _id: 'testimonial-sevara-holmanova', name: 'Sevara',
      audioUrl: '/audio/sevara-holmanova.ogg',
      audioFileId: 'file-05c1b64b400eb72d87d6427fa509a23d35f4dd79-ogg',
    };
    vi.mocked(sanityFetch).mockResolvedValue({ managed: true, items: [original] });
    expect((await fetchTestimonials('uz'))[0].audioMp3Url).toBe('/audio/sevara-holmanova.mp3');
    const replacement = { ...original, audioFileId: 'new-upload', audioFileUrl: '/audio/changed.mp3' };
    vi.mocked(sanityFetch).mockResolvedValue({ managed: true, items: [replacement] });
    const [changed] = await fetchTestimonials('uz');
    expect(changed.audioFileUrl).toBe(replacement.audioFileUrl);
    expect(changed.audioMp3Url).toBeUndefined();
  });

  it('uses CMS cover and file edits and respects hidden or unpublished reviews', async () => {
    const changed = {
      _id: 'testimonial-sherzod-beknazarov', name: 'Sherzod Beknazarov', company: 'Incontrol',
      coverImage: '/images/testimonials/sherzod-beknazarov.webp',
      videoUrl: 'https://player.vimeo.com/video/1109892890',
      videoFileUrl: '/videos/testimonials/sherzod-beknazarov.mp4',
      videoShape: 'portrait',
    };
    vi.mocked(sanityFetch).mockResolvedValue({ managed: true, items: [
      changed, { ...changed, _id: 'hidden', hidden: true },
    ] });
    const items = await fetchTestimonials('uz');
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ image: changed.coverImage, videoFileUrl: changed.videoFileUrl, roundVideo: false });
    vi.mocked(sanityFetch).mockResolvedValue({ managed: true, items: [] });
    expect(await fetchTestimonials('uz')).toEqual([]);
  });

  it('retains the Studio crop and focal point on a previously mirrored image', async () => {
    const coverImage = 'https://cdn.sanity.io/images/h6ymmj0v/production/7b6af8ece6bb0babdd04ec317643d8c48693a8d3-320x320.jpg';
    vi.mocked(sanityFetch).mockResolvedValue({ managed: true, items: [{
      _id: 'testimonial-tulqin-xolmirzayev', name: 'Tulqin', coverImage,
      frame: { width: 320, height: 320, crop: { top: .1, bottom: .4, left: .5, right: 0 }, hotspot: { x: .75, y: .3 } },
    }] });
    const [item] = await fetchTestimonials('uz');
    expect(new URL(item.image).searchParams.get('rect')).toBe('160,32,160,160');
    expect(item.focus).toEqual([.75, .3]);
  });

  it('prefers the checked local video for existing CMS entries without duplicating them', async () => {
    vi.mocked(sanityFetch).mockResolvedValue([
      { name: 'Sherbek', company: 'Muborak', videoFileUrl: '/videos/testimonials/sherbek-muborak-davra.mp4' },
      { name: 'Den Aroma', company: 'Den Aroma', videoUrl: 'https://player.vimeo.com/video/1141138719?h=fdc64d08aa' },
    ]);
    const items = await fetchTestimonials('uz');
    expect(items.filter((item) => item.name === 'Sherbek')).toHaveLength(1);
    expect(items.find((item) => item.name === 'Den Aroma')?.videoFileUrl).toBe('/videos/testimonials/den-aroma.mp4');
  });
});
