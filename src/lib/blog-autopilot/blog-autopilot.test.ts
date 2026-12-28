import { afterEach, describe, expect, it, vi } from 'vitest';
import { CLIENTS_COUNT, PROJECTS_COUNT } from '@/lib/company-facts';
import { FABRICATED_CLIENTS } from '@/lib/fabricated-clients';
import markdownIndex from '@/lib/blog-markdown-index.json';
import { buildPrompt, generateArticle, parseArticle } from './generate';
import { pingIndexNow } from './indexing';
import { markdownToPortableText } from './portable-text';
import { calculateSlopScore, checkArticleQuality, type GeneratedArticle } from './quality';
import { sampleArticle } from './test-article';
import { allTopics, isDuplicateTopic, pickTopic, TOPIC_CLUSTERS, topicFromTitle } from './topics';

const HREF = '/xizmatlar/logo-dizayni';
const goodArticle = (overrides: Partial<GeneratedArticle> = {}) =>
  sampleArticle(HREF, `${CLIENTS_COUNT}+ mijoz va ${PROJECTS_COUNT}+ loyiha tajribasi.`, overrides);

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
    const extra = (line: string) => codes(goodArticle({ content: `${goodArticle().content}\n\n${line}` }));
    expect(extra('Sotuv 40 foizga oshdi.')).toContain('INVENTED_STAT');
    expect(extra('2017-yildan beri ishlaymiz.')).toContain('UNVERIFIED_NUMBER');
    expect(extra("Narxi 5 000 000 so'm.")).toContain('INVENTED_PRICE');
  });

  const withLine = (line: string) => codes(goodArticle({ content: `${goodArticle().content}\n\n${line}` }));

  // 2026-12: avtomat neymingni 7–15 kun, brendbukni 3–8 hafta deb yozgan edi (rasmiysi 10 va 7 kun).
  it.each([
    'Neyming jarayoni odatda 7 dan 15 ish kunigacha vaqt oladi.',
    'Brendbuk tayyorlash 3 haftadan 8 haftagacha davom etadi.',
    'Brendbuk muddati 3 hafta – 2 oy.',
    'Firma uslubini ishlab chiqish odatda bir necha hafta vaqt oladi.',
    'Tezkor patent 10–20 kunda tayyor bo‘ladi.',
    'Tovar belgisini oddiy tartibda ro‘yxatdan o‘tkazish 7-9 oy davom etadi.',
    'POSM dizayni 3 kundan 7 kungacha vaqt oladi.',
  ])('rejects a timeline that differs from the price list: %s', (line) => {
    expect(withLine(line)).toContain('WRONG_DURATION');
  });

  it.each([
    'Neyming 10 kun vaqt oladi.',
    'Brendbukning o‘zi 7 kunda tayyor bo‘ladi.',
    'Neyming va logotip bilan birga paketda jami muddat 20–45 kun.',
    'Tovar belgisi oddiy tartibda 7 oy, tezkor tartibda 20–40 kunda ro‘yxatdan o‘tadi, muddat shunga qarab tanlanadi.',
    'Vobler oyoqchasi qancha vaqt xizmat qiladi? Odatda ikki oy.',
  ])('accepts official timelines and unrelated periods: %s', (line) => {
    expect(withLine(line)).toEqual([]);
  });

  it('checks the FAQ question together with its answer', () => {
    const faq = [...goodArticle().faq, { question: 'Neyming qancha vaqt oladi?', answer: 'Odatda 10 dan 15 ish kunigacha.' }];
    expect(codes(goodArticle({ faq }))).toContain('WRONG_DURATION');
  });

  it.each([
    ['Nom esda qoladigan bo mezon bo‘lishi shart.', 'GARBLED'],
    ['Arzon plyonka tez ko mevalib ketadi.', 'GARBLED'],
    ['Xaridor aynan 3 soniyada qaror qiladi.', 'INVENTED_STAT'],
    ['Ranglar orasida yetmish foizlik farq bo‘lsin.', 'INVENTED_STAT'],
    ['Bu usul sotuv natijasini kafolatlaydi.', 'GUARANTEE'],
    ['<div class="cta">Aloqa</div>', 'RAW_HTML'],
  ])('rejects %s', (line, code) => {
    expect(withLine(line)).toContain(code);
  });

  it('requires length, FAQ, answer-first, service link', () => {
    const result = codes(goodArticle({ content: '## Sarlavha\n\nQisqa matn.', faq: [] }));
    expect(result).toEqual(expect.arrayContaining(['TOO_SHORT', 'FAQ_MISSING', 'ANSWER_FIRST', 'NO_SERVICE_LINK']));
  });

  it('flags translation calques and Cyrillic', () => {
    const calques = 'Bugungi kunda logotip muhim rol o‘ynaydi. Shuni ta’kidlash joizki, zamonaviy dunyoda hammasi o‘zgardi.';
    expect(codes(goodArticle({ content: `${goodArticle().content}\n\n${calques}` }))).toContain('CALQUE');
    expect(codes(goodArticle({ content: `${goodArticle().content}\n\nBu yechim brendni yangi bosqichga olib chiqadi.` }))).toContain('CALQUE');
    expect(codes(goodArticle({ content: `${goodArticle().content}\n\nЛоготип.` }))).toContain('NOT_LATIN');
    const english = `${'A logo is the face of a brand and the team draws sketches before choosing a direction. '.repeat(120)}[x](${HREF})`;
    expect(codes(goodArticle({ content: english, faq: [] }))).toContain('NOT_UZBEK');
  });

  it('enforces the 7-step anti-slop SEO checks and computes slop score', () => {
    const slopTitle = codes(goodArticle({ title: 'Brending sirlarini ochish: mukammal qo‘llanma' }));
    expect(slopTitle).toContain('SLOP_TITLE');

    const fluffIntro = codes(
      goodArticle({
        content: goodArticle().content.replace(/^[^\n]+/, 'Bugungi kunda har bir biznes logotipga ega bo‘lishi kerak, chunki bozor tez o‘zgarmoqda va xaridorlar sifatli dizaynni izlaydi, shuning uchun to‘g‘ri tanlov qilish kerak.'),
      }),
    );
    expect(fluffIntro).toEqual(expect.arrayContaining(['INTRO_FLUFF', 'CALQUE']));

    const wall = `${'Toshkentda tadbirkorlar logotip tanlashda rang, shrift va bosma talablarini hisobga oladi. '.repeat(12)}`;
    expect(codes(goodArticle({ content: `${goodArticle().content}\n\n${wall}` }))).toContain('WALL_OF_TEXT');

    const badHeading = codes(goodArticle({ content: `${goodArticle().content}\n\n## Xulosa\n\nQisqa yakun.` }));
    expect(badHeading).toContain('SLOP_HEADING');

    const statementOnly = goodArticle({
      content: goodArticle().content.replaceAll('?', '.'),
    });
    expect(codes(statementOnly)).toContain('H2_QUESTIONS');

    const missingRelated = checkArticleQuality(goodArticle(), {
      serviceHref: HREF,
      relatedPostHrefs: ['/blog/kichik-biznes-uchun-logo-xatolari'],
    });
    expect(missingRelated.map((i) => i.code)).toContain('NO_RELATED_POST_LINK');
    expect(calculateSlopScore(missingRelated)).toBeGreaterThan(0);
    expect(calculateSlopScore([])).toBe(0);
  });
});

describe('topics', () => {
  it('covers all 9 services with a /xizmatlar link and unique ids', () => {
    expect(TOPIC_CLUSTERS.map((c) => c.id)).toHaveLength(9);
    expect(new Set(TOPIC_CLUSTERS.map((c) => c.serviceHref))).toEqual(
      new Set(['logo-dizayni', 'qadoq-dizayni', 'patent', 'brandbook', 'neyming', 'firmenniy-stil', 'posm-materiallar', 'car-wrap-design', 'targeting'].map((slug) => `/xizmatlar/${slug}`)),
    );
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

  it('recognizes the intent of older Uzbek guides despite different titles', () => {
    const topics = allTopics();
    for (const id of ['neyming-1', 'neyming-2', 'neyming-8', 'car-wrap-4', 'brendbuk-1', 'firma-uslubi-1', 'firma-uslubi-3', 'patent-1', 'patent-8']) {
      const topic = topics.find((item) => item.id === id)!;
      expect(isDuplicateTopic(topic, markdownIndex.uz), id).toBe(true);
      expect(isDuplicateTopic(topic, []), id).toBe(false);
      expect(isDuplicateTopic(topicFromTitle(topic.title), markdownIndex.uz), id).toBe(true);
    }
  });

  it('keeps separate questions and industry-specific guides available', () => {
    const topics = allTopics();
    for (const id of ['neyming-3', 'brendbuk-2', 'brendbuk-4', 'patent-2', 'patent-soha-3']) {
      expect(isDuplicateTopic(topics.find((item) => item.id === id)!, markdownIndex.uz), id).toBe(false);
    }
    expect(isDuplicateTopic(topicFromTitle('Brendbuk narxi'), markdownIndex.uz)).toBe(false);
  });

  it('does not treat the same industry angle of another service as a duplicate', () => {
    const angles = allTopics().filter((t) => t.id.includes('-soha-'));
    for (const topic of angles) {
      const others = angles.filter((other) => other.clusterId !== topic.clusterId).map((other) => ({ title: other.title }));
      expect(isDuplicateTopic(topic, others), topic.id).toBe(false);
      expect(isDuplicateTopic(topic, [{ title: topic.title }]), topic.id).toBe(true);
    }
  });

  it('maps every seed title given manually to its own cluster', () => {
    for (const cluster of TOPIC_CLUSTERS) {
      for (const seed of cluster.seeds) expect(topicFromTitle(seed).clusterId, seed).toBe(cluster.id);
    }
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
    expect(prompt).toContain('neyming — 10 kun');
    expect(prompt).toContain('tezkor — 20–40 kun');
  });

  it('parses JSON reply defensively', () => {
    const parsed = parseArticle('```json\n{"title":"T","description":"D","content":"C","faq":[{"question":"Q?","answer":"A"},{"question":""}],"keywords":["k"]}\n```');
    expect(parsed.faq).toEqual([{ question: 'Q?', answer: 'A' }]);
  });

  it('converts markdown with headings, lists, bold and links', () => {
    const blocks = markdownToPortableText('# H1\n\nJavob **qalin** va [logotip](/xizmatlar/logo-dizayni).\n\n## Savol?\n\n- bir\n- ikki\n\n1. birinchi');
    const textBlocks = blocks.filter((b) => b._type === 'block');
    expect(textBlocks.map((b) => b.style)).toEqual(['normal', 'h2', 'normal', 'normal', 'normal']);
    expect(textBlocks[0].markDefs[0].href).toBe('/xizmatlar/logo-dizayni');
    expect(textBlocks[0].children.some((c) => c.marks.includes('strong'))).toBe(true);
    expect(textBlocks.slice(2).map((b) => b.listItem)).toEqual(['bullet', 'bullet', 'number']);
    expect(textBlocks.slice(2).map((b) => b.children.map((c) => c.text).join(''))).toEqual(['bir', 'ikki', 'birinchi']);
  });

  // Bir marta tozalash yetmaydi: ichki teg o'chsa, tashqi bo'laklar yangi teg bo'lib yig'iladi.
  it.each([
    '<scr<script>x</script>ipt>alert(1)</script>',
    '<ifr<iframe></iframe>ame src="https://example.com"></iframe>',
    '<<b>script>alert(1)</script >',
    '<script>alert(1)</script\t\n bar>',
  ])('leaves no HTML behind when tags are nested: %s', (html) => {
    const text = markdownToPortableText(`Boshi ${html} oxiri`)
      .filter((block) => block._type === 'block')
      .flatMap((block) => block.children.map((child) => child.text))
      .join('');
    expect(text).not.toMatch(/<\/?[a-z]/i);
    expect(text.startsWith('Boshi ') && text.endsWith('oxiri')).toBe(true);
  });

  // Den Aroma keysida iframe, script va tugma HTML'i ekranda kod bo'lib chiqqan edi.
  it('never turns HTML, code ticks or GitHub alerts into visible text, and parses callouts', () => {
    const blocks = markdownToPortableText(
      'Boshi.\n\n<div style="padding:56% 0 0 0"><iframe src="https://player.vimeo.com/video/1"></iframe></div>\n<script src="x.js"></script>\n<button onclick="go()">Bosing</button>\n\n> [!TIP]\n> `.uz` domenini oling.\n\n5 < 7 va 9 > 3',
    );
    expect(blocks).toHaveLength(3);
    expect(blocks[0]._type === 'block' && blocks[0].children.map((c) => c.text).join('')).toBe('Boshi.');
    expect(blocks[1]).toMatchObject({ _type: 'articleCallout', kind: 'tip', body: '.uz domenini oling.' });
    expect(blocks[2]._type === 'block' && blocks[2].children.map((c) => c.text).join('')).toBe('5 < 7 va 9 > 3');
  });
});

describe('IndexNow', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('skips without key', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect((await pingIndexNow(['https://www.jonbranding.uz/blog/x'], 'https://www.jonbranding.uz', ''))[0].ok).toBe(false);
  });

  it('posts url list with key location to Bing/Yandex endpoints', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }));
    vi.stubGlobal('fetch', fetchMock);
    const results = await pingIndexNow(['https://www.jonbranding.uz/blog/x'], 'https://www.jonbranding.uz', 'abc123');
    expect(results.every((r) => r.ok)).toBe(true);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['https://api.indexnow.org/indexnow', 'https://yandex.com/indexnow']);
    const payload = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(payload).toMatchObject({ host: 'www.jonbranding.uz', key: 'abc123', keyLocation: 'https://www.jonbranding.uz/indexnow-key.txt' });
  });
});

describe('Gemini model zaxirasi', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('yopilgan model (404) oʻrniga keyingisini sinaydi', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test');
    vi.stubEnv('BLOG_GEMINI_MODEL', 'gemini-2.5-flash');
    const reply = { candidates: [{ content: { parts: [{ text: '{"title":"Sarlavha"}' }] } }] };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(Response.json(reply));
    vi.stubGlobal('fetch', fetchMock);
    expect((await generateArticle(allTopics()[0])).title).toBe('Sarlavha');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('kalit xatosida (403) boshqa modelni sinamaydi', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test');
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 403 }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(generateArticle(allTopics()[0])).rejects.toThrow('403');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('BLOG_GEMINI_MODEL bo‘sh bo‘lsa GEMINI_MODEL ni ishlatadi', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test');
    vi.stubEnv('BLOG_GEMINI_MODEL', '');
    vi.stubEnv('GEMINI_MODEL', 'gemini-custom-blog');
    const reply = { candidates: [{ content: { parts: [{ text: '{"title":"Sarlavha"}' }] } }] };
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json(reply));
    vi.stubGlobal('fetch', fetchMock);
    expect((await generateArticle(allTopics()[0])).title).toBe('Sarlavha');
    expect(String(fetchMock.mock.calls[0][0])).toContain('/gemini-custom-blog:');
  });
});

describe('markdownToPortableText — blog migration features', () => {
  it('keeps a stray opening bracket out of the link text', () => {
    const [block] = markdownToPortableText('Qarang [[logotip](/xizmatlar/logo-dizayni)].');
    expect(block._type).toBe('block');
    if (block._type !== 'block') return;
    expect(block.markDefs.map((def) => def.href)).toEqual(['/xizmatlar/logo-dizayni']);
    expect(block.children.map((child) => child.text)).toEqual(['Qarang [', 'logotip', '].']);
  });

  it('handles quotes, italics, h4, nested lists, callouts, real tables and skips comments/rules', () => {
    const md = [
      '<!-- real-cases -->',
      '> **Misol.** Matn *kursiv* bilan.',
      '',
      '> [!CHECKLIST]',
      '> - Nomni patent bazasida tekshiring',
      '> - Domen bo‘shligini ko‘ring',
      '',
      '#### Kichik sarlavha',
      '- bir',
      '    - ichki',
      '',
      '| | Oddiy | Tezkor |',
      '|---|---|---|',
      '| **Muddat** | 7 oy | 10 kun |',
      '',
      '---',
      'Oxiri.',
    ].join('\n');
    const blocks = markdownToPortableText(md);
    const plain = (b: (typeof blocks)[number]) => (b._type === 'block' ? b.children.map((c) => c.text).join('') : '');
    expect(blocks[0]._type === 'block' && blocks[0].style).toBe('blockquote');
    expect(blocks[0]._type === 'block' && blocks[0].children.some((c) => c.marks.includes('em'))).toBe(true);
    expect(blocks[1]).toMatchObject({
      _type: 'articleCallout',
      kind: 'checklist',
      items: ['Nomni patent bazasida tekshiring', 'Domen bo‘shligini ko‘ring'],
    });
    expect(blocks[2]._type === 'block' && blocks[2].style).toBe('h4');
    expect(blocks[4]).toMatchObject({ _type: 'block', listItem: 'bullet', level: 2 });
    expect(blocks[5]).toMatchObject({
      _type: 'articleTable',
      headers: ['', 'Oddiy', 'Tezkor'],
      rows: [expect.objectContaining({ cells: ['**Muddat**', '7 oy', '10 kun'] })],
    });
    expect(plain(blocks[6])).toBe('Oxiri.');
    expect(blocks).toHaveLength(7);
  });
});
