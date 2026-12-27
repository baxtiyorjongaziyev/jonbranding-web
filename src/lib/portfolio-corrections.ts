import caseDescriptionsUz from '@/data/case-descriptions-uz.json';
import caseMetaTitles from '@/data/case-meta-titles.json';
import type { PortfolioProject } from '@/lib/portfolio-fallbacks';

/**
 * CMS'da bitta ish uchun ikkitadan hujjat bor. Shablon matnli nusxalar
 * so'rovdan chiqariladi, CMS'dan hech narsa o'chirilmaydi. Ularning eski
 * manzillari `next.config.js` da asosiy keysga yo'naltirilgan.
 */
export const DUPLICATE_PORTFOLIO_IDS = [
  'C3zxqryw9STeevmBNEsEXy', // revo
  'xoyvHeR9LWL6lxpNWI08H6', // enros
  'V2a6kRsf39b2Ai1A2vTy62', // yasira-gozallik-va-tozalik
  '2aWf3QCMOiMohdaXTauWx1', // sarmilk-brend-identikasini-yaratish
  'V2a6kRsf39b2Ai1A2vNenW', // feel-it-sat-uchun-logo
  'v2QPAS0EbzGFgyFjtc1BJR', // savod-rebrending-keys
  'Ev2lTaexZt4bJi6UGbKYpA', // arfadel (shablon matn, to'liq keys: portfolio-arfadel)
  '67DdE3aKx6xHZlkgkBGaUC', // geonest (shablon matn, to'liq keys: portfolio-geonest)
];

const CANONICAL_PORTFOLIO_SLUGS: Readonly<Record<string, string>> = {
  'yasira-gozallik-va-tozalik': 'yasira',
  'sarmilk-brend-identikasini-yaratish': 'sarmilk',
  'feel-it-sat-uchun-logo': 'feel-it',
  'savod-rebrending-keys': 'savod',
};

export function resolveCanonicalPortfolioSlug(slug: string): string {
  return CANONICAL_PORTFOLIO_SLUGS[slug] ?? slug;
}

type Correction = {
  /** CMS tavsifida shu parcha turgandagina almashtiriladi: CMS tuzatilsa, CMS matni ustun. */
  marker: string;
  text: Pick<PortfolioProject, 'title' | 'description' | 'metaTitle' | 'metaDescription' | 'tags' | 'body'>
    & Partial<Pick<PortfolioProject, 'client'>>;
};

// Faktlar manbasi: t.me/JonBranding 98, 199, 246, 258 va keyslarning o'z rasmlari.
export const CORRECTIONS: Readonly<Record<string, Correction>> = {
  rashmilk: {
    marker: 'saytga muvaffaqiyatli joylandi',
    text: {
      title: 'Rash Milk',
      description: "Rash Milk'ning MIRO suti va siroklari uchun qadoq dizayni. Siroklarning har bir ta'mi alohida tanilib turadi, birga esa bitta oila bo'lib ko'rinadi.",
      metaTitle: 'Rash Milk — qadoq dizayni',
      metaDescription: "Rash Milk'ning MIRO suti va siroklari uchun qadoq dizayni: to'rt xil sirok, bitta uslub va bosmaga tayyor maketlar.",
      tags: ['Rash Milk', 'MIRO', 'Qadoq dizayni', 'Sut', 'Sirok'],
      body: [
        { heading: 'Vazifa', paragraph: "MIRO siroki do'kon rastasida ajralib turishi kerak edi. Yana bir shart: to'rt xil ta'm bitta oila bo'lib ko'rinsin." },
        { heading: 'Yechim', paragraph: "Sirok qadog'iga qora rangni tanladik, u mahsulotga premium ko'rinish beradi. MIRO logosi markazda turadi. Har bir ta'mning o'z rangi va mevasi bor, mahsulotning o'zi esa ishtaha ochadigan qilib ko'rsatilgan. Sut qadoqlari oq fonda, ko'za va tog' tasviri bilan ishlangan." },
        { heading: 'Nima topshirdik', paragraph: "Qadoq konsepsiyasini ishlab chiqdik, uni to'rt xil ta'mga moslashtirdik va bosmaga tayyor maketlarni topshirdik." },
      ],
    },
  },
  revo: {
    marker: 'Biznesingiz uchun 10 kun ichida',
    text: {
      title: 'Revo',
      description: "Podshipnik brendi uchun nom va qadoq dizayni. Har bir podshipnik turi qutidagi rangi va rasmi bilan ajralib turadi.",
      metaTitle: 'Revo — nom va qadoq dizayni',
      metaDescription: 'Revo podshipnik brendi uchun nom va qadoq dizayni: bitta uslubdagi qutilar, har bir tur uchun alohida rang va rasm.',
      tags: ['Revo', 'Neyming', 'Qadoq dizayni', 'Podshipnik'],
      body: [
        { heading: 'Nom', paragraph: "Mijozimiz uchun xalqaro darajadagi brend nomi — Revo'ni ishlab chiqdik." },
        { heading: 'Qadoq', paragraph: "Qutilar bitta uslubda: qora fon, tepada Revo logosi, yonida podshipnikning o'zi. Har bir tur o'z rangi va rasmi bilan ajratilgan. Qora qutilar yonida karton rangli variant ham bor." },
      ],
    },
  },
  // CMS matni boshqa mijoz (MELAMUS pardalari) haqida, 12 ta rasmning hammasi esa Muborak Club'niki.
  muborak: {
    marker: 'MELAMUS',
    text: {
      title: 'Muborak Club',
      client: 'Muborak Club',
      description: "Tadbirkorlar klubi Muborak Club uchun logotip va firma uslubi: “M” harflaridan yig'ilgan quyosh belgisi, a'zolik kartasidan do'ppi va bayroqqacha.",
      metaTitle: 'Muborak Club — firma uslubi: tadbirkorlar klubi',
      metaDescription: "Tadbirkorlar klubi Muborak Club uchun logotip va firma uslubi: “M” harflaridan yig'ilgan quyosh belgisi, a'zolik kartasidan do'ppi va bayroqqacha.",
      tags: ['Muborak Club', 'Logotip', 'Firma uslubi', 'Tadbirkorlar klubi'],
      body: [
        { heading: 'Vazifa', paragraph: "Muborak Club — tadbirkorlar klubi, shiori “Tadbirkorlar uyi”. Unga a'zolik kartasida, peshtoqda va sahnada bir xil yaxshi ko'rinadigan belgi kerak edi." },
        { heading: 'Logotip', paragraph: "“M” harflari aylana bo'lib turadi va quyosh shaklini hosil qiladi. Belgi nom bilan birga ham, yolg'iz ham ishlaydi." },
        { heading: 'Firma uslubi', paragraph: "Oq va tillarang-qum rang vizitka, a'zolik kartasi, tasma, daftar, ruchka, krujka, do'ppi, futbolka, mikrofon, tabela va bayroqqa o'tdi." },
      ],
    },
  },
  yasira: {
    marker: 'katta sharaf',
    text: {
      title: 'Yasira',
      description: "Kosmetika, parfyumeriya, shaxsiy parvarish va uy mahsulotlari do'koni uchun firma uslubi.",
      metaTitle: 'Yasira — firma uslubi',
      metaDescription: "Yasira kosmetika va parfyumeriya do'koni uchun firma uslubi: logo, do'kon ichi, forma, qadoq va ijtimoiy tarmoq.",
      tags: ['Yasira', 'Firma uslubi', 'Kosmetika', 'Parfyumeriya'],
      body: [
        { heading: 'Vazifa', paragraph: "Yasira do'konida kosmetika, parfyumeriya, shaxsiy parvarish va uy mahsulotlari bir joyda sotiladi. Shularning hammasini bitta ko'rinishga keltirish kerak edi." },
        { heading: 'Yechim', paragraph: "To'q ko'k rang va oq yozuvli logoga tayangan uslub ishlab chiqdik. U peshtoqda, do'kon ichida, kassada, xodimlar formasida, mahsulot qadog'ida va ijtimoiy tarmoq sahifasida bir xil ko'rinadi." },
      ],
    },
  },
  enros: {
    marker: "Bu doko'n",
    text: {
      title: 'Enros',
      description: "Elektr tovarlari, kabel va qurilish materiallari do'koni uchun nom, logo va firma uslubi.",
      metaTitle: 'Enros — nom, logo va firma uslubi',
      metaDescription: "Elektr tovarlari do'koni uchun Enros nomi, chaqmoqli logo va firma uslubi: ofis, forma, kaska, mashina va kepka.",
      tags: ['Enros', 'Neyming', 'Logotip', 'Firma uslubi', 'Elektr tovarlari'],
      body: [
        { heading: 'Vazifa', paragraph: "Kompaniya ko'p yillardan beri elektr tovarlari, kabel va qurilish materiallari sotadi. Mijozlari bor edi, lekin brend nomi ham, logosi ham yo'q edi. Odamlar do'konni egasining ismi bilan aytib yurardi." },
        { heading: 'Nom', paragraph: 'Ishni nomdan boshladik. Enros — Energy, Resources va Store so\'zlaridan olingan.' },
        { heading: 'Logo va firma uslubi', paragraph: "Logo — qizil fonda keskin chaqmoq. Ofis devori, forma, kaska, mashina va kepka bitta uslubda ishlangan." },
        { heading: 'Nima o\'zgardi', paragraph: "Endi mijoz do'konni tanishiga bitta nom bilan aytib bera oladi: Enros." },
      ],
    },
  },
  sarmilk: {
    marker: 'aralash xar hil',
    text: {
      title: 'Sarmilk',
      description: "Saryog' ishlab chiqaruvchi kompaniya uchun logo va firma uslubi: mashinadan tortib qadoqqacha bitta ko'rinish.",
      metaTitle: 'Sarmilk — logo va firma uslubi',
      metaDescription: "Saryog' ishlab chiqaruvchi Sarmilk uchun logo, firma uslubi, qadoq va brend qo'llanmasi.",
      tags: ['Sarmilk', 'Logotip', 'Firma uslubi', 'Qadoq', 'Sut mahsulotlari'],
      body: [
        { heading: 'Vazifa', paragraph: "Kompaniyaning logosi ham, yagona dizayni ham yo'q edi. Har bir material har xil ko'rinardi." },
        { heading: 'Logo', paragraph: "Logoda \"S\" harfi va to'lqinlar birlashgan. To'lqin sut va tabiiylikni bildiradi. Ko'k rang ishonchni, oq rang tozalikni anglatadi." },
        { heading: 'Firma uslubi', paragraph: "Mashinalar, xodimlar kiyimi, sumka, daftar, ruchka, qadoq va Instagram postlari uchun dizayn tayyorladik." },
        { heading: "Qo'llanma", paragraph: "Logo va ranglarni qanday ishlatishni yozib, kompaniyaga qo'llanma qilib topshirdik." },
      ],
    },
  },
};

/**
 * Standartga mos bo'lmagan Google sarlavhalari (docs/KEYS-NOMLARI.md, 6-bo'lim). `from` — CMS'dagi
 * eski qiymat: CMS'da sarlavha o'zgartirilsa, bu yozuv ishlamaydi va CMS matni ustun.
 */
export const CASE_META_TITLES: Readonly<Record<string, { from: string; to: string }>> = caseMetaTitles;

/** Dalilsiz yoki uzuq o'zbekcha tavsiflar. `from` — CMS'dagi eski tavsif parchasi, qoida yuqoridagidek. */
export const CASE_DESCRIPTIONS_UZ: Readonly<Record<string, { from: string; to: string }>> = caseDescriptionsUz;

export function correctPortfolioProject<T extends PortfolioProject>(project: T): T {
  const metaTitle = CASE_META_TITLES[project.slug];
  const description = CASE_DESCRIPTIONS_UZ[project.slug];
  const patch: Partial<PortfolioProject> = {};
  if (metaTitle && project.metaTitle === metaTitle.from) patch.metaTitle = metaTitle.to;
  if (description && project.description?.includes(description.from)) {
    patch.description = description.to;
    patch.metaDescription = description.to;
  }
  return correctStaleText(Object.keys(patch).length ? { ...project, ...patch } : project);
}

function correctStaleText<T extends PortfolioProject>(project: T): T {
  const correction = CORRECTIONS[project.slug];
  if (!correction) return project;

  const hasMarker = (value?: unknown): boolean =>
    typeof value === 'string' && value.includes(correction.marker);

  const descStale = hasMarker(project.description);
  const titleStale = hasMarker(project.title) || hasMarker(project.metaTitle);
  const metaDescStale = hasMarker(project.metaDescription);
  const bodyStale = Array.isArray(project.body)
    && JSON.stringify(project.body).includes(correction.marker);

  if (!descStale && !titleStale && !metaDescStale && !bodyStale) {
    return project;
  }

  if (descStale) {
    return { ...project, ...correction.text };
  }

  const patched: T = { ...project };
  if (titleStale) {
    patched.title = correction.text.title;
    patched.metaTitle = correction.text.metaTitle;
  }
  if (metaDescStale) {
    patched.metaDescription = correction.text.metaDescription;
  }
  if (bodyStale) {
    patched.body = correction.text.body;
  }
  return patched;
}
