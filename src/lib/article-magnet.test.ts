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
  });

  it('shows nothing where the topic does not match', () => {
    // "Biznes upakovka" brend haqida, bosma haqida emas.
    expect(articleMagnet({ slug: 'biznes-upakovka-nima', title: "Biznes 'upakovka'" })).toBeNull();
    expect(articleMagnet({ slug: 'brendbuk-nima', title: 'Brendbuk nima?' })).toBeNull();
    expect(articleMagnet({ slug: 'startup-uchun-brend-yaratish', title: 'Startup uchun brend' })).toBeNull();
  });
});
