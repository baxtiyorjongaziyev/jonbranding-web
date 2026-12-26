import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { syncCloudflareCovers, type CloudflareCoverOptions, type CloudflareCoverWriter } from './cloudflare-covers';

const credentials = { accountId: 'test-account', token: 'test-token' };
const post = (extra = {}) => ({ _id: 'uz-post', _rev: 'rev-original', title: 'Kompaniya nomi', slug: 'kompaniya-nomi', language: 'uz', ...extra });
const options = () => ({ credentials, prepare: vi.fn(async () => new Uint8Array([1, 2, 3])) });
function writer(rows: ReturnType<typeof post>[]) {
  const commit = vi.fn(async () => ({}));
  const set = vi.fn((_fields: Record<string, unknown>) => ({ commit }));
  const ifRevisionId = vi.fn((_rev: string) => ({ set }));
  const patch = vi.fn((_id: string) => ({ ifRevisionId }));
  const fetch = vi.fn(async (_query: string, _params?: Record<string, unknown>): Promise<unknown> => rows);
  const upload = vi.fn(async () => ({ _id: 'image-centred' }));
  const createIfNotExists = vi.fn(async () => ({}));
  return { fetch, assets: { upload }, createIfNotExists, patch, set, commit, ifRevisionId };
}
const run = (w: ReturnType<typeof writer>, opts: CloudflareCoverOptions = options(), limit = 10) => syncCloudflareCovers(w as unknown as CloudflareCoverWriter, limit, opts);
let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  fetchMock = vi.fn(async (url: string) => url.endsWith('/subscriptions')
    ? Response.json({ success: true, result: [], result_info: { total_count: 0 } })
    : Response.json({ result: { image: btoa('test-image-bytes') } }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe('free Cloudflare cover sync', () => {
  it('uses 4B, prints the logo before upload and attaches one asset to translations', async () => {
    const w = writer([post(), post({ _id: 'ru-post', slug: 'kompaniya-nomi', language: 'ru' })]);
    const opts = options();
    const result = await run(w, opts);
    expect(result.done).toEqual(['kompaniya-nomi']);
    expect(fetchMock.mock.calls.filter(([url]) => String(url).includes('/ai/run/')).map(([url]) => url))
      .toEqual(['https://api.cloudflare.com/client/v4/accounts/test-account/ai/run/@cf/black-forest-labs/flux-2-klein-4b']);
    expect(opts.prepare).toHaveBeenCalledOnce();
    expect(w.assets.upload).toHaveBeenCalledWith('image', Buffer.from([1, 2, 3]), { filename: 'blog-cover-kompaniya-nomi-4b.jpg', contentType: 'image/jpeg' });
    expect(w.set).toHaveBeenCalledTimes(2);
    expect(w.set.mock.calls[0][0]).toMatchObject({ coverSource: 'cloudflare-4b', coverImage: { asset: { _ref: 'image-centred' } } });
    expect(w.ifRevisionId).toHaveBeenCalledWith('rev-original');
  });

  it('does not generate or write anything in dry-run mode', async () => {
    const w = writer([post()]);
    const result = await run(w, { ...options(), dryRun: true });
    expect(result.planned).toEqual(['kompaniya-nomi']);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(w.patch).not.toHaveBeenCalled();
    expect(w.assets.upload).not.toHaveBeenCalled();
    expect(w.createIfNotExists).not.toHaveBeenCalled();
  });

  it('redraws a rejected 4B cover first, but never a Drive or manual one', async () => {
    const w = writer([
      post({ _id: 'new', slug: 'yangi', date: '2026-12-26' }),
      post({ _id: 'bad', slug: 'yomon', coverRef: 'image-bad', coverSource: 'cloudflare-4b' }),
      post({ _id: 'manual', slug: 'manual', coverRef: 'image-manual' }),
      post({ _id: 'drive', slug: 'drive', coverRef: 'image-drive', coverDriveFileId: 'file:time' }),
    ]);
    const result = await run(w, { ...options(), redo: ['yomon', 'manual', 'drive'] });
    expect(result.done).toEqual(['yomon', 'yangi']);
    expect(w.patch.mock.calls.map(([id]) => id)).toEqual(['bad', 'new']);
  });

  it('preserves Drive covers, manual covers and the real project photograph', async () => {
    const w = writer([
      post({ coverDriveFileId: 'drive-file:time' }),
      post({ _id: 'manual', slug: 'manual', coverRef: 'image-manual' }),
      post({ _id: 'keep', slug: 'dokonga-nom-tanlash' }),
      post({ _id: 'done', slug: 'done', coverRef: 'image-done', coverSource: 'cloudflare-4b' }),
    ]);
    expect((await run(w)).planned).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(w.patch).not.toHaveBeenCalled();
  });

  it('reuses a completed translation after a partial publication failure', async () => {
    const w = writer([post({ coverRef: 'image-ready', coverSource: 'cloudflare-4b' }), post({ _id: 'en-post', language: 'en' })]);
    expect((await run(w)).done).toEqual(['kompaniya-nomi']);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(w.assets.upload).not.toHaveBeenCalled();
    expect(w.set.mock.calls[0][0]).toMatchObject({ coverImage: { asset: { _ref: 'image-ready' } } });
  });

  it('never publishes a drawing without a centred logo', async () => {
    const w = writer([post()]);
    const result = await run(w, { credentials, prepare: vi.fn(async () => null) });
    expect(result.redraw).toEqual(['kompaniya-nomi']);
    expect(result.remaining).toBe(1);
    expect(w.assets.upload).not.toHaveBeenCalled();
    expect(w.patch).not.toHaveBeenCalled();
  });

  it('leaves the whole queue pending when the daily quota is exhausted', async () => {
    fetchMock.mockImplementation(async (url: string) => url.endsWith('/subscriptions')
      ? Response.json({ success: true, result: [] })
      : Response.json({ errors: [{ message: 'daily quota exhausted' }] }, { status: 429 }));
    const w = writer([post(), post({ _id: 'second', slug: 'second' })]);
    const result = await run(w);
    expect(result.failed).toHaveLength(1);
    expect(result.remaining).toBe(2);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(w.assets.upload).not.toHaveBeenCalled();
  });

  it('stops before inference on a paid account or inaccessible billing API', async () => {
    fetchMock.mockImplementation(async () => Response.json({ success: false }, { status: 403 }));
    const w = writer([post()]);
    expect((await run(w)).failed).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(w.patch).not.toHaveBeenCalled();
  });

  it('does not overwrite a document changed during generation', async () => {
    const w = writer([post()]);
    w.commit.mockRejectedValue(new Error('409 revision conflict'));
    const result = await run(w);
    expect(result.done).toEqual([]);
    expect(result.remaining).toBe(1);
    expect(w.ifRevisionId).toHaveBeenCalledWith('rev-original');
    expect(result.failed[0].error).toContain('409');
  });

  it('creates a code-only cover after checking its latest revision', async () => {
    const w = writer([]);
    w.fetch.mockImplementation(async (_query, params) => params?.id ? { _rev: 'created-rev' } : []);
    const result = await run(w, { ...options(), staticPosts: [{ slug: 'code-only', title: 'Koddagi maqola' }] });
    expect(result.done).toEqual(['code-only']);
    expect(w.createIfNotExists).toHaveBeenCalledWith(expect.objectContaining({ _id: 'blogCover-code-only', _type: 'blogCover' }));
    expect(w.ifRevisionId).toHaveBeenCalledWith('created-rev');
  });
});
