import { afterEach, describe, expect, it, vi } from 'vitest';
import { CLIENTS_COUNT, PROJECTS_COUNT } from '@/lib/company-facts';
import { FABRICATED_CLIENTS } from '@/lib/fabricated-clients';
import { buildPrompt, parseArticle } from './generate';
import { pingIndexNow } from './indexing';
import { markdownToPortableText } from './portable-text';
import { checkArticleQuality, type GeneratedArticle } from './quality';
import { allTopics, isDuplicateTopic, pickTopic, TOPIC_CLUSTERS, topicFromTitle } from './topics';

const HREF = '/xizmatlar/logo-dizayni';
const answer =
  'Toshkentda logotip narxi dizaynerning tajribasi, konsepsiyalar soni va topshiriladigan fayllar to‘plamiga bog‘liq. Arzon variant tez tayyorlanadi, lekin keyin bosma va tashqi reklamada muammo chiqaradi. Professional jarayonda brif, tahlil, eskizlar va barcha vektor formatlar bor, shuning uchun natija yillar davomida ishlaydi.';
const body = Array.from({ length: 20 }, (_, i) =>
  `## ${i + 1}-savol: nimaga e'tibor berish kerak?\n\nLogotip ustida ishlaganda biz avval biznesning maqsadini aniqlaymiz, keyin raqobatchilarni ko'rib chiqamiz va eskizlar chizamiz. Har bir variantni kichik o'lchamda, oq-qora rangda va katta banner ustida sinab ko'ramiz. Shunda belgi telefon ekranida ham, peshlavhada ham bir xil yaxshi o'qiladi va mijoz uni tez eslab qoladi.`,
).join('\n\n');

function goodArticle(overrides: Partial<GeneratedArticle> = {}): GeneratedArticle {
  return {
    title: 'Toshkentda logotip narxi nimaga bog‘liq: amaliy yo‘riqnoma',
    description: 'Logotip narxi tajriba, konsepsiyalar soni va fayllar to‘plamiga bog‘liq. Qanday tanlashni va nimaga pul to‘lashni tushuntiramiz.',
    content: `${answer}\n\n${body}\n\nBatafsil: [Logotip dizayni](${HREF}). ${CLIENTS_COUNT}+ mijoz va ${PROJECTS_COUNT}+ loyiha tajribasi.`,
    faq: [
      { question: 'Logotip necha kunda tayyor bo‘ladi?', answer: 'Odatda bir hafta atrofida.' },
      { question: 'Qaysi fayllar beriladi?', answer: 'SVG, PDF va PNG.' },
      { question: 'Logotipni keyin o‘zgartirsa bo‘ladimi?', answer: 'Ha, kelishilgan tahrirlar doirasida.' },
    ],
    keywords: ['logotip narxi'],
    ...overrides,
  };
}

const codes = (article: GeneratedArticle) => checkArticleQuality(article, { serviceHref: HREF }).map((i) => i.code);

describe('quality gate', () => {
  it('passes a clean article', () => {
    expect(codes(goodArticle())).toEqual([]);
  });

  it.each(['Biz brend yaratamiz', 'logotip yaratib beramiz', 'Biz buni yaratdik'])('rejects banned verb: %s', (phrase) => {
    expect(codes(goodArticle({ content: `${goodArticle().content}\n\n${phrase}.` }))).toContain('BANNED_VERB');
  });

  it('rejects javon', () => {
    expect(codes(goodArticle({ content: `${goodArticle().content}\n\nMahsulot javonda turadi.` }))).toContain('JAVON');
  });

  it('rejects fabricated clients', () => {
    expect(codes(goodArticle({ content: `${goodArticle().content}\n\n${FABRICATED_CLIENTS[0]} bilan ishladik.` }))).toContain('FAKE_CLIENT');
  });

  it('rejects numbers not from company-facts and invented percentages', () => {
    const result = codes(goodArticle({ content: `${goodArticle().content}\n\n350 dan ortiq mijoz. Sotuv 40% oshdi.` }));
    expect(result).toEqual(expect.arrayContaining(['UNVERIFIED_NUMBER', 'INVENTED_STAT']));
  });

  it('requires length, FAQ, answer-first, service link', () => {
    const result = codes(goodArticle({ content: '## Sarlavha\n\nQisqa matn.', faq: [] }));
    expect(result).toEqual(expect.arrayContaining(['TOO_SHORT', 'FAQ_MISSING', 'ANSWER_FIRST', 'NO_SERVICE_LINK']));
  });

  it('flags translation calques and Cyrillic', () => {
    const calques = 'Bugungi kunda logotip muhim rol o‘ynaydi. Shuni ta’kidlash joizki, zamonaviy dunyoda hammasi o‘zgardi.';
    expect(codes(goodArticle({ content: `${goodArticle().content}\n\n${calques}` }))).toContain('CALQUE');
    expect(codes(goodArticle({ content: `${goodArticle().content}\n\n${'Логотип очень важен для бизнеса. '.repeat(10)}` }))).toContain('NOT_LATIN');
  });
});

describe('topics', () => {
  it('covers all 8 services with a /xizmatlar link and unique ids', () => {
    expect(TOPIC_CLUSTERS.map((c) => c.id)).toHaveLength(8);
    TOPIC_CLUSTERS.forEach((c) => expect(c.serviceHref).toMatch(/^\/xizmatlar\//));
    const ids = allTopics().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('skips topics already used by id or similar title', () => {
    const first = pickTopic([], new Date('2026-12-01T04:00:00Z'))!;
    expect(isDuplicateTopic(first, [{ autopilotTopicId: first.id }])).toBe(true);
    expect(isDuplicateTopic(first, [{ title: first.title }])).toBe(true);
    const next = pickTopic([{ autopilotTopicId: first.id }], new Date('2026-12-01T04:00:00Z'))!;
    expect(next.id).not.toBe(first.id);
  });

  it('rotates clusters day by day and returns null when exhausted', () => {
    const a = pickTopic([], new Date('2026-12-01T04:00:00Z'))!;
    const b = pickTopic([], new Date('2026-12-02T04:00:00Z'))!;
    expect(a.clusterId).not.toBe(b.clusterId);
    expect(pickTopic(allTopics().map((t) => ({ autopilotTopicId: t.id })))).toBeNull();
  });

  it('maps a manual topic to the closest service', () => {
    expect(topicFromTitle('Tovar belgisini ro‘yxatdan o‘tkazish muddati').serviceHref).toBe('/xizmatlar/patent');
  });
});

describe('generation helpers', () => {
  it('prompt carries the rules and the service link', () => {
    const prompt = buildPrompt(allTopics()[0]);
    expect(prompt).toContain('yaratamiz');
    expect(prompt).toContain('polka');
    expect(prompt).toContain(`${CLIENTS_COUNT}+`);
    expect(prompt).toContain(HREF);
  });

  it('parses JSON reply defensively', () => {
    const parsed = parseArticle('```json\n{"title":"T","description":"D","content":"C","faq":[{"question":"Q?","answer":"A"},{"question":""}],"keywords":["k"]}\n```');
    expect(parsed.faq).toEqual([{ question: 'Q?', answer: 'A' }]);
  });

  it('converts markdown with headings, lists, bold and links', () => {
    const blocks = markdownToPortableText('# H1\n\nJavob **qalin** va [logotip](/xizmatlar/logo-dizayni).\n\n## Savol?\n\n- bir\n- ikki\n\n1. birinchi');
    expect(blocks.map((b) => b.style)).toEqual(['normal', 'h2', 'normal', 'normal', 'normal']);
    expect(blocks[0].markDefs[0].href).toBe('/xizmatlar/logo-dizayni');
    expect(blocks[0].children.some((c) => c.marks.includes('strong'))).toBe(true);
    expect(blocks.slice(2).map((b) => b.listItem)).toEqual(['bullet', 'bullet', 'number']);
  });
});

describe('IndexNow', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('skips without key', async () => {
    expect((await pingIndexNow(['https://www.jonbranding.uz/blog/x'], 'https://www.jonbranding.uz', ''))[0].ok).toBe(false);
  });

  it('posts url list with key location to Bing/Yandex endpoints', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }));
    vi.stubGlobal('fetch', fetchMock);
    const results = await pingIndexNow(['https://www.jonbranding.uz/blog/x'], 'https://www.jonbranding.uz', 'abc123');
    expect(results.every((r) => r.ok)).toBe(true);
    const payload = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(payload).toMatchObject({ host: 'www.jonbranding.uz', key: 'abc123', keyLocation: 'https://www.jonbranding.uz/indexnow-key.txt' });
  });
});
