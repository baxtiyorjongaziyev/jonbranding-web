// To'liq zanjir: cron so'rovi → mavzu → (mock) Gemini → sifat qo'riqchisi →
// Sanity yozuvi → revalidate → IndexNow → Telegram.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  fetchSanity: vi.fn(),
  create: vi.fn(),
  generate: vi.fn(),
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock('next/cache', () => ({ revalidateTag: mocks.revalidateTag, revalidatePath: mocks.revalidatePath }));
vi.mock('@/sanity/lib/client', () => ({
  SANITY_TAGS: { all: 'sanity', post: 'sanity:post' },
  client: { withConfig: () => ({ fetch: mocks.fetchSanity, create: mocks.create }) },
}));
vi.mock('@/lib/blog-autopilot/generate', () => ({ generateArticle: mocks.generate }));

import { GET } from './route';
import { sampleArticle } from '@/lib/blog-autopilot/test-article';

const article = (extra = '', href = '/xizmatlar/logo-dizayni', related: Array<{ slug: string }> = []) =>
  sampleArticle(href, `${related[0] ? `[Tegishli qo‘llanma](/blog/${related[0].slug}) ` : ''}${extra}`);

const ENV = { ...process.env };
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  Object.assign(process.env, {
    CRON_SECRET: 'cron-secret',
    SANITY_API_WRITE_TOKEN: 'write-token',
    INDEXNOW_KEY: 'indexnow-key',
    TELEGRAM_BOT_TOKEN: 'bot-token',
    TELEGRAM_ADMIN_CHAT_ID: '42',
    MOCK_TELEGRAM: 'false',
  });
  delete process.env.BLOG_AUTOPILOT;
  delete process.env.GSC_SERVICE_ACCOUNT_JSON;
  delete process.env.BLOG_COVERS;
  delete process.env.BLOG_COVER_DRIVE_FOLDER_ID;
  delete process.env.BLOG_COVER_SERVICE_ACCOUNT_JSON;
  mocks.fetchSanity.mockImplementation(async (query: string) => (query.includes('_createdAt') ? 0 : query.includes('count(') ? 0 : []));
  mocks.create.mockImplementation(async (doc: unknown) => doc);
  fetchMock = vi.fn(async (url: string) =>
    String(url).includes('telegram') ? new Response(JSON.stringify({ ok: true })) : new Response(null, { status: 202 }),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  // A blog or cover update must not expire unrelated portfolio, home or text data.
  const unexpectedTags = mocks.revalidateTag.mock.calls.map(([tag]) => tag).filter((tag) => tag !== 'sanity:post');
  vi.unstubAllGlobals();
  Object.values(mocks).forEach((mock) => mock.mockReset());
  process.env = { ...ENV };
  expect(unexpectedTags).toEqual([]);
});

const call = (query = '', auth = 'Bearer cron-secret') =>
  GET(new NextRequest(`https://www.jonbranding.uz/api/blog-agent${query}`, { headers: { authorization: auth } }));

const telegramTexts = () =>
  fetchMock.mock.calls.filter(([url]) => String(url).includes('telegram')).map(([, init]) => JSON.parse(init.body).text as string);

describe('/api/blog-agent autopilot', () => {
  it('rejects requests without the cron secret', async () => {
    expect((await call('', 'Bearer wrong')).status).toBe(401);
    process.env.AMOCRM_CRON_SECRET = 'crm-secret';
    expect((await call('?force=1', 'Bearer crm-secret')).status).toBe(401);
  });

  it('publishes a passing article and pings IndexNow + Telegram', async () => {
    mocks.generate.mockImplementation(async (topic: { serviceHref: string }, _issues: unknown, related: Array<{ slug: string }> = []) =>
      article('', topic.serviceHref, related),
    );
    const res = await call();
    const json = await res.json();
    expect(json.published).toBe(true);
    const doc = mocks.create.mock.calls[0][0];
    expect(doc._id).not.toMatch(/^drafts\./);
    expect(doc).toMatchObject({ _type: 'post', language: 'uz', author: 'Baxtiyorjon Gaziyev' });
    expect(doc.autopilotTopicId).toBeTruthy();
    expect(doc.faq).toHaveLength(3);
    expect(doc.relatedService).toMatch(/^\/xizmatlar\//);
    expect(mocks.revalidateTag).toHaveBeenCalledExactlyOnceWith('sanity:post', { expire: 0 });
    const indexNowCalls = fetchMock.mock.calls.filter(([url]) => String(url).includes('indexnow'));
    expect(indexNowCalls).toHaveLength(2);
    expect(JSON.parse(indexNowCalls[0][1].body).urlList[0]).toBe(json.url);
    expect(telegramTexts()[0]).toContain('Blogda yangi maqola');
  });

  // Egasining qarori (2026-12-23): muqova pullik API bilan emas, obuna orqali (Drive papkasi) keladi.
  it('never calls a paid image API by default, even when the keys exist', async () => {
    process.env.GEMINI_API_KEY = 'gemini-key';
    process.env.OPENAI_API_KEY = 'openai-key';
    mocks.generate.mockImplementation(async (topic: { serviceHref: string }, _issues: unknown, related: Array<{ slug: string }> = []) =>
      article('', topic.serviceHref, related),
    );
    const imageCalls = () => fetchMock.mock.calls.filter(([url]) => /generativelanguage|api\.openai/.test(String(url)));
    expect((await (await call()).json()).published).toBe(true);
    await call('?covers=3');
    expect(imageCalls()).toHaveLength(0);

    process.env.BLOG_COVERS = 'api';
    await call();
    await call('?covers=3');
    expect(imageCalls()).toHaveLength(0);
  });

  it('tells the owner where the cover comes from, or which secret is missing', async () => {
    mocks.generate.mockImplementation(async (topic: { serviceHref: string }, _issues: unknown, related: Array<{ slug: string }> = []) =>
      article('', topic.serviceHref, related),
    );
    process.env.BLOG_COVER_DRIVE_FOLDER_ID = '1AbCdEfGhIjKlMnOpQrStUv';
    await call();
    expect(telegramTexts()[0]).toMatch(/Muqova: .*Cloudflare 4B/);

    fetchMock.mockClear();
    process.env.BLOG_COVER_SERVICE_ACCOUNT_JSON = '{"client_email":"bot@x.iam","private_key":"key"}';
    await call();
    expect(telegramTexts()[0]).toMatch(/Muqova: .*Cloudflare 4B/);
    expect(telegramTexts()[0]).not.toContain('BLOG_COVER_SERVICE_ACCOUNT_JSON');
  });

  it('takes the logo job report: refreshes the cache and tells the owner, writes nothing', async () => {
    process.env.BLOG_AUTOPILOT = 'off'; // muqovalar baribir qo'yiladi, xabar yo'qolmasin
    const json = await (await call('?covers=1&logo=logo-nima,<b>x</b>&plain=qadoq')).json();
    expect(json).toEqual({ reported: 2 });
    expect(mocks.revalidateTag).toHaveBeenCalledExactlyOnceWith('sanity:post', { expire: 0 });
    expect(telegramTexts()).toHaveLength(1);
    expect(telegramTexts()[0]).toMatch(/✅ logo bilan: .*\/blog\/logo-nima/);
    expect(telegramTexts()[0]).toMatch(/⚠️ logosiz .*\/blog\/qadoq/);
    expect(telegramTexts()[0]).not.toContain('<b>x');
    expect(mocks.generate).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('keeps a failing article as draft after a retry and alerts the owner', async () => {
    mocks.generate.mockImplementation(async (topic: { serviceHref: string }) => article('Biz logotip yaratamiz. Mahsulot javonda turadi.', topic.serviceHref));
    const json = await (await call()).json();
    expect(mocks.generate).toHaveBeenCalledTimes(2);
    expect(json).toMatchObject({ published: false, draft: true });
    expect(mocks.create.mock.calls[0][0]._id).toMatch(/^drafts\./);
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('indexnow'))).toBe(false);
    expect(telegramTexts()[0]).toContain('qoralamada qoldi');
  });

  it('does not write twice on the same Tashkent day', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-01T20:30:00Z')); // Toshkentda 2-dekabr 01:30
    mocks.fetchSanity.mockResolvedValueOnce(1);
    const json = await (await call()).json();
    expect(json.skipped).toBe(true);
    expect(mocks.fetchSanity.mock.calls[0][1]).toEqual({ since: '2026-12-01T19:00:00.000Z' });
    expect(mocks.generate).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('fails before generation with an actionable error when write token is missing', async () => {
    process.env.SANITY_API_WRITE_TOKEN = '';
    const res = await call();
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatchObject({ code: 'SANITY_WRITE_TOKEN_MISSING', hint: expect.stringContaining('SANITY_API_WRITE_TOKEN') });
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it('stops when BLOG_AUTOPILOT=off', async () => {
    process.env.BLOG_AUTOPILOT = 'off';
    expect((await (await call()).json()).skipped).toBe(true);
    expect((await (await call('?force=1')).json()).skipped).toBe(true);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('rejects Markdown and Sanity duplicates before generation', async () => {
    const manual = (title: string) => call(`?dryRun=1&topic=${encodeURIComponent(title)}`);
    expect((await manual('Kuchli brend nomini tanlash uchun 7 qoida')).status).toBe(409);
    const title = 'Brendbuk va guideline farqi: biznesga qaysi biri kerak';
    mocks.fetchSanity.mockResolvedValueOnce([{ title }]);
    expect((await manual(title)).status).toBe(409);
    expect(mocks.generate).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('allows an explicit override without shadowing the original Markdown URL', async () => {
    const title = 'Kuchli brend nomini tanlash uchun 7 qoida';
    mocks.generate.mockImplementation(async (topic: { serviceHref: string }, _issues: unknown, related: Array<{ slug: string }> = []) => ({
      ...article('', topic.serviceHref, related),
      title,
    }));
    const json = await (await call(`?force=1&topic=${encodeURIComponent(title)}`)).json();
    expect(json).toMatchObject({ published: true, slug: 'kuchli-brend-nomini-tanlash-uchun-7-qoida-2' });
  });

  it('retries when a new topic produces a previously published title', async () => {
    mocks.generate.mockImplementation(async (topic: { serviceHref: string }, _issues: unknown, related: Array<{ slug: string }> = []) => ({
      ...article('', topic.serviceHref, related),
      title: 'Kuchli brend nomini tanlash uchun 7 qoida!',
    }));
    const json = await (await call('?dryRun=1')).json();
    expect(mocks.generate).toHaveBeenCalledTimes(2);
    expect(json).toMatchObject({ passed: false, issues: [{ code: 'DUPLICATE_TITLE' }] });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('dry run generates and checks without writing', async () => {
    mocks.generate.mockImplementation(async (topic: { serviceHref: string }, _issues: unknown, related: Array<{ slug: string }> = []) =>
      article('', topic.serviceHref, related),
    );
    const json = await (await call('?dryRun=1')).json();
    expect(json).toMatchObject({ dryRun: true, passed: true, slopScore: 0 });
    expect(mocks.create).not.toHaveBeenCalled();
  });
});
