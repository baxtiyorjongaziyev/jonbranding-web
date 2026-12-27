import { describe, expect, it } from 'vitest';
import { caseSeoTitle } from './case-naming';
import { CASE_DESCRIPTIONS_UZ, CASE_META_TITLES, correctPortfolioProject, DUPLICATE_PORTFOLIO_IDS, resolveCanonicalPortfolioSlug } from './portfolio-corrections';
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

  it('fixes stale title or body even if description was edited in the CMS', () => {
    const partial = {
      ...base,
      slug: 'revo',
      description: 'CMS ichida tuzatilgan matn',
      title: '1. Biznesingiz uchun 10 kun ichida nom',
      body: [{ heading: 'Eski', paragraph: 'Biznesingiz uchun 10 kun ichida' }],
    };
    const fixed = correctPortfolioProject(partial);
    expect(fixed.description).toBe('CMS ichida tuzatilgan matn');
    expect(fixed.title).toBe('Revo');
    expect(JSON.stringify(fixed.body)).not.toContain('10 kun ichida');
  });

  it('resolves canonical slugs for duplicate portfolio entries', () => {
    expect(resolveCanonicalPortfolioSlug('yasira-gozallik-va-tozalik')).toBe('yasira');
    expect(resolveCanonicalPortfolioSlug('rashmilk')).toBe('rashmilk');
  });

  it('cuts the channel call-to-action and contacts off the end of a case', () => {
    expect(sanitizePublicText("Uslub tayyor. Siz ham katta ishlar qilasiz ammo brendiz yo'qmi? 📲 Yozing: @someone 📞 Gaplashamiz: +998000000000")).toBe('Uslub tayyor.');
    expect(sanitizePublicText("Uslub tayyor. Sizga ham biznesingizga mos, ma’noli va professional brend kerak bo‘lsa — bizga murojaat qiling. Yozing: @someone Telegram kanal: @x")).toBe('Uslub tayyor.');
    expect(sanitizePublicText("Uslub tayyor. Siz ham brend qurasizmi? 📞 +998 90 123 45 67")).toBe('Uslub tayyor.');
    expect(sanitizePublicText("Uslub tayyor. Gaplashamiz: +998 90 123 45 67\nTelegram kanal: @x")).toBe('Uslub tayyor.');
    expect(sanitizePublicText('Yozing, birga topamiz.')).toBe('Yozing, birga topamiz.');
  });
});

describe('Google sarlavhalari standarti', () => {
  it("eski CMS sarlavhasini standart nomga almashtiradi, CMS'da tuzatilgani ustun", () => {
    const old = { ...base, slug: 'bodomchi-brend-aydentikasi', metaTitle: 'Bodomchi Brend Aydentikasi | Jon Branding' };
    expect(caseSeoTitle(presentPortfolioProject(old), 'uz')).toBe("Bodomchi — brendbuk: to'liq firma uslubi");
    expect(caseSeoTitle(presentPortfolioProject({ ...old, metaTitle: 'Bodomchi — yangi' }), 'uz')).toBe('Bodomchi — yangi');
  });

  it("har bir yangi nom {Brend} — {ish turi} ko'rinishida va 60 belgigacha", () => {
    const bad = Object.entries(CASE_META_TITLES)
      .filter(([, { to }]) => !/^[^—:]+ — [^—:]+(: [^—:]+)?$/.test(to) || to.length > 60 || /[!?"|]|keys/i.test(to))
      .map(([slug, { to }]) => `${slug}: ${to} (${to.length})`);
    expect(bad).toEqual([]);
  });

  it("muborak keysida rasmlardagi brend chiqadi: Muborak Club, MELAMUS emas", () => {
    const project = presentPortfolioProject({
      ...base,
      slug: 'muborak',
      client: 'MELAMUS',
      title: 'Muborak: MELAMUS brendi uchun korporativ identika yechimi',
      metaTitle: 'MELAMUS brendi uchun korporativ identika | Jon Branding',
      description: 'Jon Branding agentligi MELAMUS brendi uchun muvaffaqiyatli loyihani yakunladi.',
    });
    expect(project).toMatchObject({ title: 'Muborak Club', client: 'Muborak Club' });
    expect(caseSeoTitle(project, 'uz')).toBe('Muborak Club — firma uslubi: tadbirkorlar klubi');
    expect(JSON.stringify(project)).not.toContain('MELAMUS');
  });

  it("dalilsiz o'zbekcha tavsif almashadi, CMS'da tuzatilgani ustun", () => {
    const sofmir = { ...base, slug: 'sofmir-mebel-aksessuarlari-brendingi', description: 'Bu ularning bozordagi mavqeini mustahkamladi.' };
    expect(presentPortfolioProject(sofmir).description).toBe(CASE_DESCRIPTIONS_UZ[sofmir.slug].to);
    expect(presentPortfolioProject({ ...sofmir, description: 'Yangi tavsif' }).description).toBe('Yangi tavsif');
  });

  it("Arfadel va Geonest'ning shablon nusxasi to'liq keysni yopib qo'ymaydi", () => {
    expect(DUPLICATE_PORTFOLIO_IDS).toEqual(expect.arrayContaining(['Ev2lTaexZt4bJi6UGbKYpA', '67DdE3aKx6xHZlkgkBGaUC']));
  });
});
