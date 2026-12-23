import { describe, expect, it } from 'vitest';
import { caseSeoTitle } from './case-naming';
import { FALLBACK_PORTFOLIO } from './portfolio-fallbacks';
import { presentPortfolioProject } from './portfolio-presentation';
import { CASE_DESCRIPTIONS, localizePortfolioProject } from './portfolio-translations';

const base = { ...FALLBACK_PORTFOLIO.uz[0], results: undefined };
const zayyan = presentPortfolioProject({
  ...base,
  slug: 'bekmarket-zayyan-naming-branding',
  title: 'Bekmarket Zayyan Naming & Branding',
  client: 'Zayyan (sobiq Bekmarket)',
  category: 'naming',
  metaTitle: 'Zayyan Supermarket: Naming, Logotip va Brending | Jon Branding',
  description: "Bekmarket supermarketining nomini Zayyan deb o'zgartirish",
  metaDescription: 'Bekmarket endi Zayyan!',
  tags: ['supermarket', 'brending'],
});

describe('keyslar tarjimasi', () => {
  it.each([
    ['ru', 'Zayyan — нейминг', 'Нейминг'],
    ['en', 'Zayyan — naming', 'Naming'],
    ['zh', 'Zayyan — 命名', '命名'],
  ] as const)("%s sahifada o'zbekcha sarlavha, tavsif va teg qolmaydi", (lang, title, label) => {
    const localized = localizePortfolioProject(zayyan, lang);
    const text = CASE_DESCRIPTIONS['bekmarket-zayyan-naming-branding'][lang];
    expect(caseSeoTitle(localized, lang)).toBe(title);
    expect(localized).toMatchObject({ client: 'Zayyan', categoryLabel: label, tags: [label], description: text, metaDescription: text });
  });

  it('kategoriya ishni aniq aytmasa, aniq sarlavha chiqadi', () => {
    const revo = localizePortfolioProject({ ...zayyan, slug: 'revo', title: 'Revo', category: 'corporate-style' }, 'ru');
    expect(caseSeoTitle(revo, 'ru')).toBe('Revo — нейминг и дизайн упаковки');
    expect(revo.tags).toEqual(['нейминг и дизайн упаковки']);
  });

  it("o'zbekcha sahifaga tegmaydi", () => {
    expect(localizePortfolioProject(zayyan, 'uz')).toBe(zayyan);
  });

  it("tarjimasi yo'q yangi keysda tavsif bo'sh qolmaydi", () => {
    const added = localizePortfolioProject({ ...zayyan, slug: 'yangi-keys' }, 'ru');
    expect(added.description).toBe(zayyan.description);
    expect(caseSeoTitle(added, 'ru')).toBe('Zayyan — нейминг');
  });

  it("har bir tarjima o'z tilida va Google sig'imida", () => {
    const errors = Object.entries(CASE_DESCRIPTIONS).flatMap(([slug, texts]) => [
      ...(/[а-яё]/i.test(texts.ru) && texts.ru.length <= 160 ? [] : [`${slug}/ru: ${texts.ru.length}`]),
      ...(!/[\u4e00-\u9fff]/.test(texts.en) && texts.en.length <= 160 ? [] : [`${slug}/en: ${texts.en.length}`]),
      ...(/[\u4e00-\u9fff]/.test(texts.zh) && texts.zh.length <= 90 ? [] : [`${slug}/zh: ${texts.zh.length}`]),
    ]);
    expect(errors).toEqual([]);
  });
});
