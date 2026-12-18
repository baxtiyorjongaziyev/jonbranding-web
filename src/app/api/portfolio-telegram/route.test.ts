import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET, POST } from './route';

const mock = vi.hoisted(() => ({
  pending: vi.fn(),
  change: vi.fn(),
  fetch: vi.fn(),
  create: vi.fn(),
  createIfNotExists: vi.fn(),
  upload: vi.fn(),
  parse: vi.fn(),
}));
vi.mock('@/lib/portfolio-queue', () => ({ portfolioQueue: async () => mock }));
vi.mock('@sanity/client', () => ({ createClient: () => ({ ...mock, assets: { upload: mock.upload } }) }));
vi.mock('@/lib/gemini', () => ({ parsePortfolioMetadata: mock.parse }));
vi.mock('@/lib/google-drive', () => ({ listSubfolders: async () => [] }));
const request = () =>
  new NextRequest('https://example.org/api/portfolio-telegram', {
    headers: { Authorization: 'Bearer test' },
  });
const group = { caption: 'Test caption for portfolio draft', updatedAt: 1, photos: ['photo'] };

beforeEach(() => {
  vi.resetAllMocks();
  for (const key of [
    'CRON_SECRET',
    'SANITY_TOKEN',
    'TELEGRAM_BOT_TOKEN',
    'GEMINI_API_KEY',
    'PORTFOLIO_FIREBASE_JSON',
  ])
    vi.stubEnv(key, 'test');
  mock.pending.mockResolvedValue([{ id: '1', data: group }]);
  mock.change.mockImplementation(async (_, edit) => (edit(group) ? group : null));
  mock.parse.mockResolvedValue({
    isPortfolioCase: true,
    title: 'Example',
    client: 'Example',
    results: [],
    tags: ['test'],
  });
  mock.upload.mockResolvedValue({ _id: 'image' });
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation(async () => Response.json({ ok: true, result: { file_path: 'test' } }))
  );
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('rejects unauthenticated requests before opening Firestore', async () => {
  expect((await GET(new NextRequest('https://example.org/'))).status).toBe(401);
  expect(mock.pending).not.toHaveBeenCalled();
});
it('reports unavailable Firestore without exposing an exception', async () => {
  mock.pending.mockRejectedValue(new Error('private detail'));
  const res = await GET(request());
  expect(res.status).toBe(500);
  expect(await res.text()).not.toContain('private detail');
});
it('creates new cases as drafts only', async () => {
  mock.createIfNotExists.mockResolvedValue({ _id: 'drafts.test' });
  expect((await GET(request())).status).toBe(200);
  expect(mock.createIfNotExists).toHaveBeenCalledWith(
    expect.objectContaining({ _id: expect.stringMatching(/^drafts\./) })
  );
});
it('copies the published case to a draft without patching it', async () => {
  mock.fetch
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ _id: 'case', title: 'Original', _rev: 'old' });
  expect((await POST(request())).status).toBe(200);
  expect(mock.create).toHaveBeenCalledWith(
    expect.objectContaining({ _id: 'drafts.case', title: 'Original' })
  );
  expect(mock.create.mock.calls[0][0]).not.toHaveProperty('_rev');
});
it('leaves editorial drafts untouched and reports the conflict', async () => {
  mock.fetch.mockResolvedValueOnce(null).mockResolvedValueOnce({ _id: 'case' }).mockResolvedValueOnce(true);
  expect((await GET(request())).status).toBe(500);
  expect(mock.create).not.toHaveBeenCalled();
  expect(mock.createIfNotExists).not.toHaveBeenCalled();
});
