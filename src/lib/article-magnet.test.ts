import { describe, expect, it } from 'vitest';
import { articleMagnet } from './article-magnet';

describe('articleMagnet', () => {
  it('offers the print checklist in packaging articles', () => {
    expect(articleMagnet({ slug: 'packaging-dizayni-sirlari', title: 'Дизайн упаковки' })).toBe('print');
    expect(articleMagnet({
      slug: 'etiketka-dizayni-majburiy-malumotlarni-togri-joylash', title: 'Etiketka dizayni', relatedService: '/xizmatlar/qadoq-dizayni',
    })).toBe('print');
    // Avtomat yozgan yangi maqola ro'yxatda bo'lmasa ham, xizmatiga qarab topiladi.
    expect(articleMagnet({
      slug: 'qadoq-dizayni-narxi-va-ishlab-chiqarishga-tayyor-fayl-tarkibi', title: 'Qadoq dizayni narxi', relatedService: '/xizmatlar/qadoq-dizayni',
    })).toBe('print');
  });

  it('keeps the patent checklist in naming and trademark articles', () => {
    expect(articleMagnet({ slug: 'dokonga-nom-tanlash', title: 'Do‘konga nom tanlash' })).toBe('patent');
    expect(articleMagnet({ slug: 'tezkor-patentlash-10-kunda-2026', title: 'Tezkor patentlash' })).toBe('patent');
    // Nomida "neyming" so'zi yo'q, lekin xizmati neyming.
    expect(articleMagnet({
      slug: 'kompaniya-nomi-tanlashda-7-ta-asosiy-xato', title: 'Kompaniya nomi tanlashda 7 ta asosiy xato', relatedService: '/xizmatlar/neyming',
    })).toBe('patent');
  });

  it('offers the diagnostic in branding, logo and identity articles', () => {
    // "Biznes upakovka" brend haqida, bosma haqida emas.
    for (const slug of [
      'biznes-upakovka-nima', 'brendbuk-nima', 'startup-uchun-brend-yaratish', 'kichik-biznes-uchun-logo-xatolari', 'brend-uchun-ranglar-palitrasi',
    ]) expect(articleMagnet({ slug })).toBe('diagnostics');
  });

  it('shows nothing where the topic does not match', () => {
    expect(articleMagnet({ slug: 'avtomobil-brendlash', relatedService: '/xizmatlar/car-wrap-design' })).toBeNull();
    expect(articleMagnet({ slug: 'targeting-reklama-nima', relatedService: '/xizmatlar/targeting' })).toBeNull();
    // Biznes egasiga emas, brending mutaxassisi bo'lmoqchi odamga yozilgan.
    expect(articleMagnet({ slug: 'brending-mutaxassisi-bolish-yoli' })).toBeNull();
  });
});
