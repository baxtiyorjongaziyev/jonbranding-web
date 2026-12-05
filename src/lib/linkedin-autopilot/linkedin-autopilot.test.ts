import { afterEach, describe, expect, it, vi } from 'vitest';
import { CLIENTS_COUNT, PROJECTS_COUNT } from '@/lib/company-facts';
import { FABRICATED_CLIENTS } from '@/lib/fabricated-clients';
import { escapeLittleText, publishOrganizationPost } from './linkedin-api';
import { buildPrompt, checkPost, parsePost, pickSource, SITE, type CaseSource, type PostSource } from './post';

const CASE: CaseSource = { slug: 'rash-milk', title: 'Rash Milk — qadoq dizayni', client: 'Rash Milk', category: 'Qadoq' };
const caseSource: PostSource = { kind: 'case', id: 'case-rash-milk', case: CASE };
const NOW = new Date('2026-12-05T04:00:00Z');

const goodText = (extra = '') =>
  `Упаковка продаёт ещё до того, как покупатель прочитает состав.\n\nДля Rash Milk мы разработали упаковку, которая выделяется на полке и остаётся узнаваемой в любом размере. ` +
  `За ${CLIENTS_COUNT}+ клиентов и ${PROJECTS_COUNT}+ проектов мы видим одно: сильная упаковка начинается с ясной идеи бренда, а не с декора. ${extra}\n\n` +
  `Qadoq — brendning birinchi so‘zi.\n\n${SITE}/portfolio/rash-milk\n\n#брендинг #упаковка #branding`;

const codes = (text: string, source: PostSource = caseSource) => checkPost({ text }, source, NOW).map((i) => i.code);

describe('linkedin quality gate', () => {
  it('passes a clean post', () => expect(codes(goodText())).toEqual([]));
  it('rejects yaratamiz', () => expect(codes(goodText('Biz yaratamiz.'))).toContain('BANNED_VERB'));
  it('rejects fabricated clients', () => expect(codes(goodText(FABRICATED_CLIENTS[0]))).toContain('FAKE_CLIENT'));
  it('rejects invented stats and numbers', () => {
    expect(codes(goodText('Продажи выросли на 40%.'))).toContain('INVENTED_STAT');
    expect(codes(goodText('Более 350 клиентов.'))).toContain('UNVERIFIED_NUMBER');
  });
  it('allows a percent that is in the case results', () => {
    const src: PostSource = { ...caseSource, case: { ...CASE, results: 'Продажи +40%' } } as PostSource;
    expect(codes(goodText('Продажи выросли на 40%.'), src)).toEqual([]);
  });
  it('requires link, hashtags, Russian and length', () => {
    expect(codes(goodText().replace(`${SITE}/portfolio/rash-milk`, ''))).toContain('NO_LINK');
    expect(codes(goodText().replace(/#\S+/g, ''))).toContain('NO_HASHTAG');
    expect(codes('short')).toEqual(expect.arrayContaining(['LENGTH', 'NOT_RUSSIAN']));
    expect(codes(goodText('x'.repeat(1400)))).toContain('LENGTH');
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
    const { FIRST_POST } = await import('./first-post-sample');
    const src: PostSource = { kind: 'case', id: 'case-muborak', case: { slug: 'muborak', title: 'Muborak', client: 'MELAMUS' } };
    expect(checkPost({ text: FIRST_POST }, src, NOW)).toEqual([]);
  });
});

describe('prompt and parsing', () => {
  it('prompt carries only case facts and the rules', () => {
    const prompt = buildPrompt(caseSource, [{ code: 'X', message: 'fix me' }], NOW);
    expect(prompt).toContain('Rash Milk');
    expect(prompt).toContain(`${SITE}/portfolio/rash-milk`);
    expect(prompt).toContain('yaratamiz');
    expect(prompt).toContain('fix me');
  });
  it('parses JSON reply', () => {
    expect(parsePost('```json\n{"text":" hi "}\n```')).toEqual({ text: 'hi' });
    expect(() => parsePost('nope')).toThrow();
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
