import { afterEach, describe, expect, it, vi } from 'vitest';
import { CLIENTS_COUNT, PROJECTS_COUNT } from '@/lib/company-facts';
import { FABRICATED_CLIENTS } from '@/lib/fabricated-clients';
import { escapeLittleText, publishOrganizationPost } from './linkedin-api';
import { assemblePost, buildPrompt, checkPost, parsePost, pickSource, SITE, type CaseSource, type LinkedInPost, type PostSource } from './post';

const CASE: CaseSource = { slug: 'rash-milk', title: 'Rash Milk — qadoq dizayni', client: 'Rash Milk', category: 'Qadoq' };
const caseSource: PostSource = { kind: 'case', id: 'case-rash-milk', case: CASE };
const NOW = new Date('2026-12-05T04:00:00Z');

const UZ = (extra = '') =>
  `Qadoq xaridor tarkibni o‘qishidan oldin sotadi.\n\nRash Milk uchun polkada ajralib turadigan va har qanday o‘lchamda taniladigan qadoq ishlab chiqdik. ${CLIENTS_COUNT}+ mijoz va ${PROJECTS_COUNT}+ loyihada bir narsani ko‘rdik: kuchli qadoq bezakdan emas, brendning aniq g‘oyasidan boshlanadi. ${extra}`;
const RU = (extra = '') =>
  `Упаковка продаёт ещё до того, как покупатель прочитает состав.\n\nДля Rash Milk мы разработали упаковку, которая выделяется на полке и остаётся узнаваемой в любом размере. За ${CLIENTS_COUNT}+ клиентов и ${PROJECTS_COUNT}+ проектов мы видим одно: сильная упаковка начинается с ясной идеи бренда. ${extra}`;
const post = (uz = UZ(), ru = RU(), tags = ['#brending', '#брендинг'], link = `${SITE}/portfolio/rash-milk`) => assemblePost(uz, ru, tags, link);

const codes = (p: LinkedInPost, source: PostSource = caseSource) => checkPost(p, source, NOW).map((i) => i.code);

describe('linkedin quality gate', () => {
  it('passes a clean bilingual post', () => expect(codes(post())).toEqual([]));
  it('rejects yaratamiz', () => expect(codes(post(UZ('Biz yaratamiz.')))).toContain('BANNED_VERB'));
  it('rejects fabricated clients', () => expect(codes(post(UZ(FABRICATED_CLIENTS[0])))).toContain('FAKE_CLIENT'));
  it('rejects invented stats and numbers', () => {
    expect(codes(post(UZ(), RU('Продажи выросли на 40%.')))).toContain('INVENTED_STAT');
    expect(codes(post(UZ('350 dan ortiq mijoz.')))).toContain('UNVERIFIED_NUMBER');
  });
  it('allows a percent that is in the case results', () => {
    const src: PostSource = { ...caseSource, case: { ...CASE, results: 'Продажи +40%' } } as PostSource;
    expect(codes(post(UZ(), RU('Продажи выросли на 40%.')), src)).toEqual([]);
  });
  it('checks languages, link, hashtags and length', () => {
    expect(codes(post(UZ('Привет мир.')))).toContain('NOT_LATIN');
    expect(codes(post(UZ(), UZ()))).toContain('NOT_RUSSIAN');
    expect(codes(post(UZ(), RU(), ['#a'], ''))).toContain('NO_LINK');
    expect(codes(post(UZ(), RU(), []))).toContain('NO_HASHTAG');
    expect(codes(post('qisqa'))).toContain('LENGTH');
    expect(codes(post(UZ('x'.repeat(900))))).toContain('LENGTH');
  });
});

describe('pickSource', () => {
  const cases = [CASE, { slug: 'b', title: 'B' }];
  const caseDay = new Date('2026-12-06T04:00:00Z');
  it('picks the newest unused case', () => {
    expect(pickSource(cases, [], caseDay)).toMatchObject({ id: 'case-rash-milk' });
    expect(pickSource(cases, ['case-rash-milk'], caseDay)).toMatchObject({ id: 'case-b' });
  });
  it('recycles the least recently used case when all are used', () => {
    expect(pickSource(cases, ['case-b', 'case-rash-milk'], caseDay)).toMatchObject({ id: 'case-rash-milk' });
  });
  it('skips broken bot-message cases', () => {
    const broken = { slug: 'x', title: '🚀 *Yangi Portfolio keysi saytga muvaffaqiyatli joylandi!*' };
    expect(pickSource([broken, CASE], [], caseDay)).toMatchObject({ id: 'case-rash-milk' });
  });
  it('uses a facts post every 4th day or without cases', () => {
    const factsDay = new Date(Math.floor(caseDay.getTime() / 86_400_000 / 4 + 1) * 4 * 86_400_000);
    expect(pickSource(cases, [], factsDay).kind).toBe('facts');
    expect(pickSource([], [], caseDay).kind).toBe('facts');
  });
});

describe('first post sample', () => {
  it('owner-facing sample passes the gate', async () => {
    const { FIRST_POST_UZ, FIRST_POST_RU, FIRST_POST_TAGS } = await import('./first-post-sample');
    const src: PostSource = { kind: 'facts', id: 'facts-0' };
    expect(checkPost(assemblePost(FIRST_POST_UZ, FIRST_POST_RU, FIRST_POST_TAGS, SITE), src, NOW)).toEqual([]);
  });
});

describe('prompt and parsing', () => {
  it('prompt carries only case facts and the rules', () => {
    const prompt = buildPrompt(caseSource, [{ code: 'X', message: 'fix me' }], NOW);
    expect(prompt).toContain('Rash Milk');
    expect(prompt).toContain('yaratamiz');
    expect(prompt).toContain('fix me');
  });
  it('parses JSON reply', () => {
    const p = parsePost('{"uz":" salom ","ru":"привет","hashtags":["brending","#x y"]}', 'L');
    expect(p).toEqual({ uz: 'salom', ru: 'привет', text: ['salom', '— — —', 'привет', 'L', '#brending #xy'].join(String.fromCharCode(10, 10)) });
    expect(() => parsePost('nope', 'L')).toThrow();
  });
});

describe('linkedin api', () => {
  afterEach(() => vi.unstubAllEnvs());
  it('escapes little-text reserved characters', () => {
    expect(escapeLittleText('#tag (a) [b] @c')).toBe('\\#tag \\(a\\) \\[b\\] \\@c');
  });
  it('posts to the organization with refreshed token', async () => {
    vi.stubEnv('LINKEDIN_REFRESH_TOKEN', 'r');
    vi.stubEnv('LINKEDIN_CLIENT_ID', 'id');
    vi.stubEnv('LINKEDIN_CLIENT_SECRET', 'sec');
    const fetcher = vi.fn(async (url: string | URL | Request, _init?: RequestInit) =>
      String(url).includes('oauth')
        ? new Response(JSON.stringify({ access_token: 'AT' }), { status: 200 })
        : new Response('', { status: 201, headers: { 'x-restli-id': 'urn:li:share:1' } }),
    );
    const urn = await publishOrganizationPost('Hello #x', fetcher as unknown as typeof fetch);
    expect(urn).toBe('urn:li:share:1');
    const [, init] = fetcher.mock.calls[1];
    const body = JSON.parse(String(init?.body));
    expect(body.author).toBe('urn:li:organization:106096719');
    expect(body.commentary).toBe('Hello \\#x');
    expect((init?.headers as Record<string, string>).authorization).toBe('Bearer AT');
  });
  it('throws without credentials and on API error', async () => {
    vi.stubEnv('LINKEDIN_ACCESS_TOKEN', '');
    vi.stubEnv('LINKEDIN_REFRESH_TOKEN', '');
    await expect(publishOrganizationPost('x', vi.fn() as unknown as typeof fetch)).rejects.toThrow('sozlanmagan');
    vi.stubEnv('LINKEDIN_ACCESS_TOKEN', 'AT');
    const fetcher = vi.fn(async () => new Response('denied', { status: 403 }));
    await expect(publishOrganizationPost('x', fetcher as unknown as typeof fetch)).rejects.toThrow('403');
  });
});
