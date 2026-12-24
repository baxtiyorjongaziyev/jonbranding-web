import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./indexing', () => ({ googleAccessToken: vi.fn(async () => 'token') }));

import { coverQueue, driveCoversConfigured, driveFolderId, driveMarker, driveNoticeSince, logoGraceBefore, matchSlug, slugFromFileName, syncDriveCovers } from './drive-covers';

const FOLDER = '1AbCdEfGhIjKlMnOpQrStUv';

function writer(posts: Array<Record<string, unknown>>) {
  const sets: Array<{ id: string; value: Record<string, unknown> }> = [];
  const uploads: Array<{ filename: string; contentType: string }> = [];
  const created: Array<Record<string, unknown>> = [];
  return {
    created,
    createIfNotExists: async (doc: Record<string, unknown>) => {
      created.push(doc);
    },
    sets,
    uploads,
    fetch: vi.fn(async () => posts) as never,
    assets: {
      upload: vi.fn(async (_type: 'image', _body: Buffer, options: { filename: string; contentType: string }) => {
        uploads.push(options);
        return { _id: `image-${uploads.length}` };
      }),
    },
    patch: (id: string) => ({
      set: (value: Record<string, unknown>) => ({
        commit: async () => {
          sets.push({ id, value });
        },
      }),
    }),
  };
}

function driveFetch(files: Array<Record<string, unknown>>) {
  return vi.fn(async (input: string | URL) => {
    const url = new URL(String(input));
    if (url.searchParams.get('alt') === 'media') return new Response(new Uint8Array([1, 2, 3]), { status: 200 });
    return new Response(JSON.stringify({ files }), { status: 200 });
  });
}

describe('blog covers from Google Drive', () => {
  beforeEach(() => {
    vi.stubEnv('BLOG_COVER_DRIVE_FOLDER_ID', FOLDER);
    vi.stubEnv('BLOG_COVER_SERVICE_ACCOUNT_JSON', JSON.stringify({ client_email: 'bot@x.iam', private_key: 'key' }));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('reads the folder id from a bare id or a full link, and rejects junk', () => {
    expect(driveFolderId(FOLDER)).toBe(FOLDER);
    expect(driveFolderId(`https://drive.google.com/drive/folders/${FOLDER}?usp=sharing`)).toBe(FOLDER);
    expect(driveFolderId("x' or 1=1")).toBeNull();
    expect(driveFolderId('')).toBeNull();
    expect(driveCoversConfigured()).toBe(true);
    // Umumiy kalit yetarli emas: u content-agent'ga ham Drive ochib, keyslarni tasdiqsiz chiqarardi.
    vi.stubEnv('BLOG_COVER_SERVICE_ACCOUNT_JSON', '');
    vi.stubEnv('GOOGLE_SERVICE_ACCOUNT_JSON', '{"client_email":"bot@x.iam","private_key":"key"}');
    expect(driveCoversConfigured()).toBe(false);
  });

  it('maps a file name to a post slug', () => {
    expect(slugFromFileName('logo-nima.jpg')).toBe('logo-nima');
    expect(slugFromFileName('Logo Nima (1).PNG')).toBe('logo-nima');
  });

  it('attaches new files, skips ones already used and reports unmatched names', async () => {
    const fresh = { id: 'f1', name: 'logo-nima.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-14T10:00:00Z' };
    const used = { id: 'f2', name: 'qadoq.png', mimeType: 'image/png', modifiedTime: '2026-12-01T10:00:00Z' };
    const stray = { id: 'f3', name: 'random.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-01T10:00:00Z' };
    vi.stubGlobal('fetch', driveFetch([fresh, used, stray]));
    const w = writer([
      { _id: 'p1', title: 'Logo nima', slug: 'logo-nima', coverDriveFileId: null },
      { _id: 'p2', title: 'Qadoq', slug: 'qadoq', coverDriveFileId: driveMarker(used) },
    ]);
    const result = await syncDriveCovers(w, 5);
    expect(result.done).toEqual(['logo-nima']);
    expect(result.unmatched).toEqual(['random.jpg']);
    expect(result.remaining).toBe(0);
    expect(w.uploads).toEqual([{ filename: 'blog-cover-logo-nima.jpg', contentType: 'image/jpeg' }]);
    expect(w.sets[0].id).toBe('p1');
    expect(w.sets[0].value.coverDriveFileId).toBe(driveMarker(fresh));
    expect(w.sets[0].value.coverImage).toMatchObject({ asset: { _ref: 'image-1' } });
  });

  it('replaces the cover when the file was redrawn, and respects the per-run limit', async () => {
    const redrawn = { id: 'f2', name: 'qadoq.png', mimeType: 'image/png', modifiedTime: '2026-12-14T12:00:00Z' };
    const other = { id: 'f1', name: 'logo-nima.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-14T10:00:00Z' };
    vi.stubGlobal('fetch', driveFetch([redrawn, other]));
    const w = writer([
      { _id: 'p1', title: 'Logo nima', slug: 'logo-nima' },
      { _id: 'p2', title: 'Qadoq', slug: 'qadoq', coverDriveFileId: 'f2:2026-12-01T10:00:00Z' },
    ]);
    const result = await syncDriveCovers(w, 1);
    expect(result.done).toEqual(['qadoq']);
    expect(result.remaining).toBe(1);
  });

  it('puts one Drive image on every translation that shares the slug', async () => {
    const file = { id: 'f1', name: 'brendbuk-nima.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-14T10:00:00Z' };
    vi.stubGlobal('fetch', driveFetch([file]));
    const w = writer([
      { _id: 'uz1', title: 'Brendbuk nima', slug: 'brendbuk-nima' },
      { _id: 'en1', title: 'What is a brand book', slug: 'brendbuk-nima' },
    ]);
    const result = await syncDriveCovers(w, 5);
    expect(result.done).toEqual(['brendbuk-nima']);
    expect(w.uploads).toHaveLength(1);
    expect(w.sets.map((item) => item.id).sort()).toEqual(['en1', 'uz1']);
  });

  it('reads every page of a large folder', async () => {
    const first = { id: 'f9', name: 'random.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-14T12:00:00Z' };
    const second = { id: 'f1', name: 'logo-nima.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-01T10:00:00Z' };
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = new URL(String(input));
        if (url.searchParams.get('alt') === 'media') return new Response(new Uint8Array([1]), { status: 200 });
        const page2 = url.searchParams.get('pageToken') === 'next';
        return new Response(JSON.stringify(page2 ? { files: [second] } : { files: [first], nextPageToken: 'next' }), { status: 200 });
      }),
    );
    const w = writer([{ _id: 'p1', title: 'Logo nima', slug: 'logo-nima' }]);
    expect((await syncDriveCovers(w, 5)).done).toEqual(['logo-nima']);
  });

  it('matches a shortened or padded file name only when exactly one post fits', () => {
    const slugs = ['brendbuk-va-guideline-farqi-biznesingiz-uchun', 'brendbuk-nima-va-kimga-kerak', 'logo-nima'];
    expect(matchSlug('logo-nima', slugs)).toBe('logo-nima');
    expect(matchSlug('brendbuk-va-guideline', slugs)).toBe('brendbuk-va-guideline-farqi-biznesingiz-uchun');
    expect(matchSlug('brendbuk-nima-va-kimga-kerak-cover', slugs)).toBe('brendbuk-nima-va-kimga-kerak');
    expect(matchSlug('brendbuk', slugs)).toBeNull(); // juda qisqa
    expect(matchSlug('photo-2026-12-15-07-39-29', slugs)).toBeNull();
    expect(matchSlug('brendbuk-va-g', ['brendbuk-va-guideline', 'brendbuk-va-gayd'])).toBeNull(); // ikki nomzod
  });

  it('the first scan of the day (06:00 UTC) looks back to yesterday, later ones two hours', () => {
    const at = (iso: string) => driveNoticeSince(new Date(iso)).toISOString();
    expect(at('2026-12-15T06:00:00Z')).toBe('2026-12-14T07:45:00.000Z'); // kechagi 08:00 tekshiruvidan oldin
    expect(at('2026-12-15T08:00:00Z')).toBe('2026-12-15T05:45:00.000Z');
  });

  it('publishes the prepared image and says which covers went out without the logo', async () => {
    const a = { id: 'f1', name: 'logo-nima.png', mimeType: 'image/png', modifiedTime: '2026-12-14T10:00:00Z' };
    const b = { id: 'f2', name: 'qadoq.png', mimeType: 'image/png', modifiedTime: '2026-12-14T09:00:00Z' };
    vi.stubGlobal('fetch', driveFetch([a, b]));
    const w = writer([
      { _id: 'p1', title: 'Logo nima', slug: 'logo-nima' },
      { _id: 'p2', title: 'Qadoq', slug: 'qadoq' },
    ]);
    const prepare = vi
      .fn()
      .mockResolvedValueOnce({ bytes: new Uint8Array([9]), mimeType: 'image/jpeg', logo: true })
      .mockImplementationOnce(async (image) => ({ ...image, logo: false }));
    const result = await syncDriveCovers(w, 5, { prepare });
    expect(result.done).toEqual(['logo-nima', 'qadoq']);
    expect(result.plain).toEqual(['qadoq']);
    expect(w.uploads.map((item) => item.filename)).toEqual(['blog-cover-logo-nima.jpg', 'blog-cover-qadoq.png']);
    expect(w.sets[0].value.coverDriveFileId).toBe(driveMarker(a));
  });

  it('leaves a cover without a logo surface in the queue and counts the drawings', async () => {
    const second = { id: 'f2', name: 'logo-nima (1).jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-15T10:00:00Z' };
    const first = { id: 'f1', name: 'logo-nima.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-14T10:00:00Z' };
    const prepare = vi.fn(async () => null);
    const w = writer([{ _id: 'p1', title: 'Logo nima', slug: 'logo-nima' }]);
    vi.stubGlobal('fetch', driveFetch([first]));
    const result = await syncDriveCovers(w, 5, { prepare });
    expect(result).toMatchObject({ done: [], redraw: ['logo-nima'], remaining: 0 });
    expect(w.sets).toEqual([]);
    vi.stubGlobal('fetch', driveFetch([second, first]));
    await syncDriveCovers(w, 5, { prepare });
    expect((prepare.mock.calls as unknown[][]).map((call) => call[1])).toEqual([1, 2]);
  });

  it('the Worker leaves fresh files to the logo job and takes only the ones it missed', async () => {
    const fresh = { id: 'f1', name: 'logo-nima.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-15T05:05:00Z' };
    const missed = { id: 'f2', name: 'qadoq.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-13T05:05:00Z' };
    vi.stubGlobal('fetch', driveFetch([fresh, missed]));
    const w = writer([
      { _id: 'p1', title: 'Logo nima', slug: 'logo-nima' },
      { _id: 'p2', title: 'Qadoq', slug: 'qadoq' },
    ]);
    const result = await syncDriveCovers(w, 5, { before: logoGraceBefore(new Date('2026-12-15T06:00:00Z')) });
    expect(result.done).toEqual(['qadoq']);
    expect(result.plain).toEqual(['qadoq']);
  });

  it('reports only freshly saved unmatched files as new', async () => {
    const old = { id: 'f3', name: 'random.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-01T10:00:00Z' };
    const fresh = { id: 'f4', name: 'photo_2026-12-15_07-39-29.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-15T07:39:33Z' };
    vi.stubGlobal('fetch', driveFetch([fresh, old]));
    const w = writer([{ _id: 'p1', title: 'Logo nima', slug: 'logo-nima' }]);
    const result = await syncDriveCovers(w, 5, { since: new Date('2026-12-15T06:00:00Z') });
    expect(result.unmatched).toEqual(['photo_2026-12-15_07-39-29.jpg', 'random.jpg']);
    expect(result.unmatchedNew).toEqual(['photo_2026-12-15_07-39-29.jpg']);
    expect(result.done).toEqual([]);
  });

  it('gives translations with their own slug the Uzbek image', async () => {
    const file = { id: 'f1', name: 'patentlash-narxi-qancha-2026.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-14T10:00:00Z' };
    vi.stubGlobal('fetch', driveFetch([file]));
    const w = writer([
      { _id: 'uz1', title: 'Patent narxi', slug: 'patentlash-narxi-qancha-2026' },
      { _id: 'ru1', title: 'Skolko stoit', slug: 'skolko-stoit-patent-2026' },
      { _id: 'en1', title: 'How much', slug: 'how-much-does-patent-cost-2026' },
    ]);
    await syncDriveCovers(w, 5);
    expect(w.uploads).toHaveLength(1);
    expect(w.sets.map((item) => item.id).sort()).toEqual(['en1', 'ru1', 'uz1']);
  });

  it('reuses the ready image of a covered translation instead of processing the file again', async () => {
    const file = { id: 'f1', name: 'expedited-trademark-registration-2026.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-14T10:00:00Z' };
    vi.stubGlobal('fetch', driveFetch([file]));
    const w = writer([
      { _id: 'en1', title: 'Expedited', slug: 'expedited-trademark-registration-2026', coverDriveFileId: driveMarker(file), coverRef: 'image-logo' },
      { _id: 'uz1', title: 'Tezkor', slug: 'tezkor-patentlash-10-kunda-2026' },
    ]);
    const prepare = vi.fn(async () => null);
    await syncDriveCovers(w, 5, { prepare });
    expect(prepare).not.toHaveBeenCalled();
    expect(w.uploads).toEqual([]);
    expect(w.sets).toHaveLength(1);
    expect(w.sets[0]).toMatchObject({ id: 'uz1', value: { coverImage: { asset: { _ref: 'image-logo' } } } });
  });

  it('stores the cover of a code-only post in its own document', async () => {
    const file = { id: 'f1', name: 'kompaniya-va-mahsulot-nomi.jpg', mimeType: 'image/jpeg', modifiedTime: '2026-12-14T10:00:00Z' };
    vi.stubGlobal('fetch', driveFetch([file]));
    const w = writer([{ _id: 'p1', title: 'Logo nima', slug: 'logo-nima' }]);
    const result = await syncDriveCovers(w, 5, {
      staticPosts: [{ slug: 'kompaniya-va-mahsulot-nomi', title: 'Nom' }, { slug: 'logo-nima', title: 'Logo nima' }],
    });
    expect(result.done).toEqual(['kompaniya-va-mahsulot-nomi']);
    expect(w.created).toEqual([
      { _id: 'blogCover-kompaniya-va-mahsulot-nomi', _type: 'blogCover', title: 'Nom', slug: { _type: 'slug', current: 'kompaniya-va-mahsulot-nomi' } },
    ]);
    expect(w.sets.map((item) => item.id)).toEqual(['blogCover-kompaniya-va-mahsulot-nomi']);
  });

  it('queues one item per article: translations merged, code-only added, covered skipped', async () => {
    const reader = {
      fetch: vi.fn(async () => [
        { title: 'Skolko stoit', slug: 'skolko-stoit-patent-2026', language: 'ru', date: '2026-04-06' },
        { title: 'Patent narxi', slug: 'patentlash-narxi-qancha-2026', language: 'uz', date: '2026-04-06' },
        { title: 'Qadoq', slug: 'qadoq', language: 'uz', date: '2026-12-01', covered: true },
        { title: 'Packaging', slug: 'qadoq', language: 'en', date: '2026-12-01' },
      ]) as never,
    };
    const items = await coverQueue(reader, 'https://www.jonbranding.uz', 20, [
      { slug: 'kompaniya-va-mahsulot-nomi', title: 'Nom', date: '2026-12-20' },
      { slug: 'dokonga-nom-tanlash', title: 'Haqiqiy loyiha surati', date: '2026-12-20' },
      { slug: 'qadoq', title: 'Qadoq', date: '2024-01-01' },
    ]);
    expect(items.map((item) => [item.slug, item.title])).toEqual([
      ['kompaniya-va-mahsulot-nomi', 'Nom'],
      ['patentlash-narxi-qancha-2026', 'Patent narxi'],
    ]);
  });

  it('builds the artist queue with a file name and prompt per post', async () => {
    const reader = { fetch: vi.fn(async () => [{ title: 'Logo nima', slug: 'logo-nima', relatedService: 'logo-dizayni' }]) as never };
    const [item] = await coverQueue(reader, 'https://www.jonbranding.uz');
    expect(item.fileName).toBe('logo-nima.jpg');
    expect(item.url).toContain('/blog/logo-nima');
    expect(item.prompt).toMatch(/photograph/i);
  });
});
