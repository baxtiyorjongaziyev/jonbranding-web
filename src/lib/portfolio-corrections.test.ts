import { describe, expect, it } from 'vitest';
import { correctPortfolioProject } from './portfolio-corrections';
import { getPortfolioFallback, type PortfolioProject } from './portfolio-fallbacks';
import { presentPortfolioProject } from './portfolio-presentation';
import { sanitizePublicText } from './sanitize-portfolio-content';

const base = getPortfolioFallback('uz', 'boyarin') as PortfolioProject;

describe('portfolio corrections', () => {
  it.each([
    ['rashmilk', '🚀 *Yangi Portfolio keysi saytga muvaffaqiyatli joylandi!*', 'Rash Milk'],
    ['revo', '1. Biznesingiz uchun 10 kun ichida o‘ziga xos nom topib, bonusiga bepulga patentlab beramiz!', 'Revo'],
    ['yasira', "Siz bilan 'Yasira loyihasi ustida ishlash biz uchun katta sharaf bo'ldi.", 'Yasira'],
    ['enros', "Bu doko'n g'oyo bozorda ko'rinmas odam edi. Tasavvur qiling.", 'Enros'],
    ['sarmilk', "Logo yo'q, dizayn yo'q, hamma narsa aralash xar hil edi.", 'Sarmilk'],
  ])('replaces the raw message published as the %s case', (slug, description, title) => {
    const result = presentPortfolioProject({ ...base, slug, description, title: description });
    expect(result.title).toBe(title);
    expect(result.description).not.toBe(description);
    expect(result.body.length).toBeGreaterThan(1);
    expect(JSON.stringify(result)).not.toContain(description);
  });

  it('lets text corrected in the CMS win', () => {
    const edited = { ...base, slug: 'revo', description: 'CMS ichida tuzatilgan matn' };
    expect(correctPortfolioProject(edited)).toBe(edited);
  });

  it('cuts the channel call-to-action and contacts off the end of a case', () => {
    expect(sanitizePublicText("Uslub tayyor. Siz ham katta ishlar qilasiz ammo brendiz yo'qmi? 📲 Yozing: @someone 📞 Gaplashamiz: +998000000000")).toBe('Uslub tayyor.');
    expect(sanitizePublicText("Uslub tayyor. Sizga ham biznesingizga mos, ma’noli va professional brend kerak bo‘lsa — bizga murojaat qiling. Yozing: @someone Telegram kanal: @x")).toBe('Uslub tayyor.');
    expect(sanitizePublicText('Yozing, birga topamiz.')).toBe('Yozing, birga topamiz.');
  });
});
