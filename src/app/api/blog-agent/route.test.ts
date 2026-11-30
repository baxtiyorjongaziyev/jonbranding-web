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
  SANITY_TAGS: { all: 'sanity:all', post: 'sanity:post' },
  client: { withConfig: () => ({ fetch: mocks.fetchSanity, create: mocks.create }) },
}));
vi.mock('@/lib/blog-autopilot/generate', () => ({ generateArticle: mocks.generate }));

import { GET } from './route';

const section = (i: number) =>
  `## ${i}-savol: logotipda nimaga qarash kerak?\n\nLogotip ustida ishlaganda avval biznes maqsadini aniqlaymiz, keyin raqobatchilarni ko'rib chiqamiz va eskizlar chizamiz. Har variantni kichik o'lchamda, oq-qora rangda va katta banner ustida sinab ko'ramiz. Shunda belgi telefon ekranida ham, peshlavhada ham bir xil yaxshi o'qiladi va mijoz uni tez eslab qoladi.`;

function article(extra = '', href = '/xizmatlar/logo-dizayni') {
  return {
    title: 'Toshkentda logotip narxi nimaga bog‘liq: amaliy yo‘riqnoma',
    description: 'Logotip narxi tajriba, konsepsiyalar soni va fayllar to‘plamiga bog‘liq. Qanday tanlashni va nimaga pul to‘lashni tushuntiramiz.',
    content: `Toshkentda logotip narxi dizaynerning tajribasi, konsepsiyalar soni va topshiriladigan fayllar to‘plamiga bog‘liq. Arzon variant tez tayyorlanadi, lekin keyin bosma va tashqi reklamada muammo chiqaradi. Professional jarayonda brif, tahlil, eskizlar va barcha vektor formatlar bor.\n\n${Array.from({ length: 20 }, (_, i) => section(i + 1)).join('\n\n')}\n\nBatafsil: [Xizmat](${href}). ${extra}`,
    faq: [
      { question: 'Logotip necha kunda tayyor bo‘ladi?', answer: 'Odatda bir hafta atrofida.' },
      { question: 'Qaysi fayllar beriladi?', answer: 'SVG, PDF va PNG.' },
      { question: 'Keyin o‘zgartirsa bo‘ladimi?', answer: 'Ha, kelishilgan tahrirlar doirasida.' },
    ],
    keywords: ['logotip narxi'],
  };
}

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
  mocks.fetchSanity.mockImplementation(async (query: string) => (query.includes('_createdAt') ? 0 : query.includes('count(') ? 0 : []));
  mocks.create.mockImplementation(async (doc: unknown) => doc);
  fetchMock = vi.fn(async (url: string) =>
    String(url).includes('telegram') ? new Response(JSON.stringify({ ok: true })) : new Response(null, { status: 202 }),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  Object.values(mocks).forEach((mock) => mock.mockReset());
  process.env = { ...ENV };
});

const call = (query = '', auth = 'Bearer cron-secret') =>
  GET(new NextRequest(`https://www.jonbranding.uz/api/blog-agent${query}`, { headers: { authorization: auth } }));

const telegramTexts = () =>
  fetchMock.mock.calls.filter(([url]) => String(url).includes('telegram')).map(([, init]) => JSON.parse(init.body).text as string);

describe('/api/blog-agent autopilot', () => {
  it('rejects requests without the cron secret', async () => {
    expect((await call('', 'Bearer wrong')).status).toBe(401);
  });

  it('publishes a passing article and pings IndexNow + Telegram', async () => {
    mocks.generate.mockImplementation(async (topic: { serviceHref: string }) => article('', topic.serviceHref));
    const res = await call();
    const json = await res.json();
    expect(json.published).toBe(true);
    const doc = mocks.create.mock.calls[0][0];
    expect(doc._id).not.toMatch(/^drafts\./);
    expect(doc).toMatchObject({ _type: 'post', language: 'uz', author: 'Baxtiyorjon Gaziyev' });
    expect(doc.autopilotTopicId).toBeTruthy();
    expect(doc.faq).toHaveLength(3);
    expect(doc.relatedService).toMatch(/^\/xizmatlar\//);
    expect(mocks.revalidateTag).toHaveBeenCalledWith('sanity:post', 'max');
    const indexNowCalls = fetchMock.mock.calls.filter(([url]) => String(url).includes('indexnow'));
    expect(indexNowCalls).toHaveLength(2);
    expect(JSON.parse(indexNowCalls[0][1].body).urlList[0]).toBe(json.url);
    expect(telegramTexts()[0]).toContain('Blogda yangi maqola');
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
    mocks.fetchSanity.mockResolvedValueOnce(1);
    const json = await (await call()).json();
    expect(json.skipped).toBe(true);
    expect(mocks.generate).not.toHaveBeenCalled();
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
  });

  it('dry run generates and checks without writing', async () => {
    mocks.generate.mockImplementation(async (topic: { serviceHref: string }) => article('', topic.serviceHref));
    const json = await (await call('?dryRun=1')).json();
    expect(json).toMatchObject({ dryRun: true, passed: true });
    expect(mocks.create).not.toHaveBeenCalled();
  });
});
