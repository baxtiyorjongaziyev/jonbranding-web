import { describe, expect, it } from 'vitest';
import { CASE_BODIES, CASE_SECTIONS, withCaseBody } from './portfolio-bodies';
import { CASE_DESCRIPTIONS_UZ, CASE_META_TITLES, CORRECTIONS } from './portfolio-corrections';
import { FALLBACK_PORTFOLIO } from './portfolio-fallbacks';
import { presentPortfolioProject } from './portfolio-presentation';

const base = { ...FALLBACK_PORTFOLIO.uz[0], results: undefined };
const TEMPLATE = "Den Aroma bozorda o'zining mustahkam o'rnini egalladi, mijozlar ishonchini oshirdi.";
const denAroma = { ...base, slug: 'den-aroma-brend-transformatsiyasi', body: [{ heading: 'Xulosa', paragraph: TEMPLATE }] };
const show = (project: typeof denAroma, lang: string) => withCaseBody(presentPortfolioProject(project), lang, project.body).body;

describe('keysning batafsil matni', () => {
  it.each([['ru', 'Задача'], ['en', 'Challenge'], ['zh', '任务']])("%s sahifada shu tildagi matn chiqadi", (lang, heading) => {
    expect(show(denAroma, lang)[0].heading).toBe(heading);
    expect(JSON.stringify(show(denAroma, lang))).not.toContain('bozorda');
  });

  it("o'zbekchada shablon matn faktlarga almashadi, CMS'da tuzatilgani ustun", () => {
    expect(show(denAroma, 'uz')[0]).toMatchObject({ heading: 'Vazifa', paragraph: expect.stringContaining('3 atirchi') });
    const edited = { ...base, slug: 'velzo-brend-tizimi', body: [{ heading: 'Vazifa', paragraph: 'Yangi matn' }] };
    expect(show(edited, 'uz')).toEqual(edited.body);
  });

  it("tarjimasi yo'q yangi keys matni bo'sh qolmaydi", () => {
    const added = { ...base, slug: 'yangi-keys' };
    expect(show(added, 'ru')).toEqual(presentPortfolioProject(added).body);
  });

  it("har bir keysda uchala tarjima bor, bo'limlari bir xil va o'z tilida", () => {
    const script = { ru: /[а-яё]/i, en: /^[^а-яё\u4e00-\u9fff]+$/i, zh: /[\u4e00-\u9fff]/ } as const;
    const errors = Object.entries(CASE_BODIES).flatMap(([slug, body]) => {
      const keys = (lang: 'uz' | 'ru' | 'en' | 'zh') => body[lang]?.map(([key]) => key).join();
      return [
        ...(['ru', 'en', 'zh'] as const).flatMap((lang) => [
          ...(keys(lang) && keys(lang) === keys('ru') ? [] : [`${slug}/${lang}: bo'limlar`]),
          ...(body[lang] ?? []).filter(([, text]) => !script[lang].test(text)).map(() => `${slug}/${lang}: til`),
        ]),
        ...(Boolean(body.uz) === Boolean(body.from) && (!body.uz || keys('uz') === keys('ru')) ? [] : [`${slug}/uz`]),
        ...(body.ru ?? []).filter(([key]) => key && !CASE_SECTIONS[key]).map(([key]) => `${slug}: ${key}`),
      ];
    });
    expect(errors).toEqual([]);
  });

  it("dalilsiz maqtov, reklama chaqirig'i va kontakt yo'q", () => {
    const text = Object.entries(CASE_BODIES).map(([slug, { from: _from, ...langs }]) => `${slug} ${JSON.stringify(langs)}`);
    const bad = /o'rnini egalladi|yuksaltir|ishonchini oshir|завоевал|leading position|\+?998|@\w|https?:|Yozing/i;
    expect(text.filter((item) => bad.test(item))).toEqual([]);
  });

  it("o'zbekcha matnda “yaratdik” va “javon” ishlatilmaydi", () => {
    const uz = [
      ...Object.values(CASE_BODIES).flatMap((body) => (body.uz ?? []).map(([, text]) => text)),
      ...Object.values(CASE_DESCRIPTIONS_UZ).map(({ to }) => to),
      ...Object.values(CASE_META_TITLES).map(({ to }) => to),
      ...Object.values(CORRECTIONS).map(({ text }) => JSON.stringify(text)),
    ];
    expect(uz.filter((text) => /yarat(amiz|dik|ib|ish)|javon/i.test(text))).toEqual([]);
  });
});
