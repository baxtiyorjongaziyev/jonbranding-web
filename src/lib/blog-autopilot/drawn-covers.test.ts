import { describe, expect, it, vi } from 'vitest';
import { DRAWINGS_PER_DAY, drawingPrompt, drawMissingCovers } from './drawn-covers';

const NOW = new Date('2026-12-27T06:00:00Z');
const bytes = new Uint8Array([1, 2, 3]);
const printed = async () => ({ bytes, mimeType: 'image/jpeg', logo: true });

function writer(posts: Array<Record<string, unknown>>, counter: unknown = null) {
  const sets: Array<{ id: string; value: Record<string, unknown> }> = [];
  const counts: number[] = [];
  const created: string[] = [];
  return {
    sets,
    counts,
    created,
    fetch: vi.fn(async (query: string) => (query.includes('blogCoverDrawings') ? counter : posts)) as never,
    assets: { upload: vi.fn(async () => ({ _id: 'image-new' })) },
    createIfNotExists: async (doc: { _id: string }) => created.push(doc._id),
    createOrReplace: async (doc: Record<string, unknown>) => counts.push(doc.count as number),
    patch: (id: string) => ({ set: (value: Record<string, unknown>) => ({ commit: async () => sets.push({ id, value }) }) }),
  };
}

const post = (n: number, extra = {}) => ({ _id: `p${n}`, title: `Maqola ${n}`, slug: `maqola-${n}`, language: 'uz', date: `2026-12-${10 + n}`, ...extra });

describe('covers drawn by Cloudflare AI', () => {
  it('draws only for posts without a cover, newest first, and marks them so Drive can still replace them', async () => {
    const w = writer([post(1), post(2), post(3, { marker: 'drive-id:time', coverRef: 'image-drive' })]);
    const draw = vi.fn(async () => bytes);
    const result = await drawMissingCovers(w, { draw, prepare: printed, now: NOW });
    expect(result).toMatchObject({ done: ['maqola-2', 'maqola-1'], remaining: 0 });
    expect(w.sets.map((item) => item.id)).toEqual(['p2', 'p1']);
    expect(w.sets[0].value.coverDriveFileId).toBe(`cloudflare:${NOW.toISOString()}`);
  });

  it('counts every drawing, unusable ones too, and stops at the daily limit', async () => {
    const posts = Array.from({ length: 9 }, (_, n) => post(n));
    const draw = vi.fn(async () => bytes);
    const w = writer(posts, { day: '2026-12-27', count: DRAWINGS_PER_DAY - 2 });
    const result = await drawMissingCovers(w, { draw, prepare: async () => null, now: NOW });
    expect(draw).toHaveBeenCalledTimes(2);
    expect(result.redraw).toHaveLength(2);
    expect(w.sets).toEqual([]);
    expect(w.counts).toEqual([DRAWINGS_PER_DAY - 1, DRAWINGS_PER_DAY]);

    const nextDay = writer(posts, { day: '2026-12-26', count: DRAWINGS_PER_DAY });
    expect((await drawMissingCovers(nextDay, { draw, prepare: printed, now: NOW })).done).toHaveLength(DRAWINGS_PER_DAY);
  });

  it('stops after the first API error', async () => {
    const draw = vi.fn(async () => Promise.reject(new Error('Cloudflare AI 429')));
    const result = await drawMissingCovers(writer([post(1), post(2)]), { draw, prepare: printed, now: NOW });
    expect(draw).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ done: [], remaining: 2, failed: [{ file: 'maqola-2', error: 'Cloudflare AI 429' }] });
  });

  it('gives a later translation the ready image, skips files waiting in Drive, opens a document for code-only posts', async () => {
    const w = writer([post(1, { marker: 'cloudflare:x', coverRef: 'image-ready' }), post(1, { _id: 'ru1', language: 'ru' }), post(2)]);
    const draw = vi.fn(async () => bytes);
    const staticPosts = [{ slug: 'faqat-kodda', title: 'Kodda' }, { slug: 'dokonga-nom-tanlash', title: 'Zayyan' }];
    const result = await drawMissingCovers(w, { draw, prepare: printed, staticPosts, skip: ['maqola-2'], now: NOW });
    expect(w.sets[0]).toMatchObject({ id: 'ru1', value: { coverDriveFileId: 'cloudflare:x' } });
    expect(result.done).toEqual(['faqat-kodda']);
    expect(w.created).toEqual(['blogCover-faqat-kodda']);
  });

  it('varies the camera angle between posts of one service', () => {
    const prompts = Array.from({ length: 5 }, (_, n) => drawingPrompt({ slug: `a${n}`, title: 'Bir xil' }));
    expect(new Set(prompts).size).toBe(5);
  });
});
