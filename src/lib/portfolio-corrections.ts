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
  text: Pick<PortfolioProject, 'title' | 'description' | 'metaTitle' | 'metaDescription' | 'tags' | 'body'>;
};

// Faktlar manbasi: t.me/JonBranding 98, 199, 246, 258 va keyslarning o'z rasmlari.
const CORRECTIONS: Readonly<Record<string, Correction>> = {
  rashmilk: {
    marker: 'saytga muvaffaqiyatli joylandi',
    text: {
      title: 'Rash Milk',
      description: "Rash Milk'ning MIRO suti va siroklari uchun qadoq dizayni. Siroklarning har bir ta'mi alohida tanilib turadi, birga esa bitta oila bo'lib ko'rinadi.",
      metaTitle: 'Rash Milk — qadoq dizayni',
      metaDescription: "Rash Milk'ning MIRO suti va siroklari uchun qadoq dizayni: to'rt xil sirok, bitta uslub va bosmaga tayyor maketlar.",
      tags: ['Rash Milk', 'MIRO', 'Qadoq dizayni', 'Sut', 'Sirok'],
      body: [
        { heading: 'Vazifa', paragraph: "MIRO siroki do'kon javonida ajralib turishi kerak edi. Yana bir shart: to'rt xil ta'm bitta oila bo'lib ko'rinsin." },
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
export const CASE_META_TITLES: Readonly<Record<string, { from: string; to: string }>> = {
  "arfadel": {
    from: "Arfadel Parfumeriya | Jon Branding",
    to: "Arfadel — firma uslubi: parfyumeriya brendi",
  },
  "bekmarket-zayyan-naming-branding": {
    from: "Zayyan Supermarket: Naming, Logotip va Brending | Jon Branding",
    to: "Zayyan — neyming: supermarket uchun yangi nom",
  },
  "belif-cafe-bakery": {
    from: "Belif Café & Bakery uchun firma uslubi | Jon Branding",
    to: "Belif Café & Bakery — firma uslubi",
  },
  "bodomchi-brend-aydentikasi": {
    from: "Bodomchi Brend Aydentikasi | Jon Branding",
    to: "Bodomchi — brendbuk: to'liq firma uslubi",
  },
  "boyarin": {
    from: "Boyarin Saryog' Qadoq Dizayni va Rebrending | Jon.Branding Portfolio",
    to: "Boyarin — qadoq dizayni: 200 va 500 g saryog'",
  },
  "den-aroma-brend-transformatsiyasi": {
    from: "Den Aroma Rebrendingi: Premium Atir Brendi Transformatsiyasi",
    to: "Den Aroma — brend-strategiya: atir brendining yangi nomi",
  },
  "feel-it": {
    from: "Feel it — ingliz tilida SAT tayyorloviga ixtisoslashgan online platforma uchun ishlab chiqilgan logo dizayn. | Jon Branding",
    to: "Feel It — logotip dizayni: onlayn SAT platformasi",
  },
  "fidda-by-sevara-kumush-brendi": {
    from: "FIDDA by Sevara: Kumush brendi uchun to'liq rebranding",
    to: "FIDDA by Sevara — brend-strategiya: kumush brendi",
  },
  "geonest": {
    from: "Geonest Engineering — Murakkab sohalar uchun sodda va kuchli vizual yechimlar | Jon Branding",
    to: "Geonest Engineering — brendbuk: muhandislik kompaniyasi",
  },
  "jafiko-light-brend-identifikatsiyasi": {
    from: "Jafiko Light: Logotip va Brend Identifikatsiyasi Dizayni",
    to: "Jafiko Light — firma uslubi: yoritish brendi",
  },
  "muborak": {
    from: "MELAMUS brendi uchun korporativ identika | Jon Branding",
    to: "MELAMUS — firma uslubi: nom va logotip",
  },
  "perfona-logotip-va-brending": {
    from: "Perfona: IT Startap uchun Logotip va Brending",
    to: "Perfona — logotip dizayni: IT startap",
  },
  "petron-polymer-brendini-yaratish": {
    from: "PETRON POLYMER: Naming, Logotip va Brending",
    to: "Petron Polymer — firma uslubi: nomdan logotipgacha",
  },
  "prime-fit-brend-identikasi": {
    from: "Prime Fit Brend Identikasi | Jon Branding tomonidan",
    to: "Prime Fit — brendbuk: fitnes brendi",
  },
  "r-studio-brend-logotipi": {
    from: "R Studio uchun premium logo dizayni | Jon Branding",
    to: "R Studio — logotip dizayni: to'y va tadbirlar kompaniyasi",
  },
  "rutera-brending-va-patent": {
    from: "Rutera Brending: Nomlash, Logo, Aydentika va Patentlash",
    to: "Rutera — brend-strategiya: nomdan patentgacha",
  },
  "savod": {
    from: "SAVOD — o‘quv markazi uchun rebrending keys | Jon Branding",
    to: "SAVOD — brendbuk: o'quv markazi rebrendingi",
  },
  "shirona": {
    from: "Shirona Café & Bakery - Naming, Logo, Firma uslubi, Brandbook, Patent | Jon Branding",
    to: "Shirona Café & Bakery — brendbuk: nom, logotip, patent",
  },
  "sofmir-mebel-aksessuarlari-brendingi": {
    from: "Sofmir: Mebel Furniturasi uchun Brend Nomi va Logotip Dizayni",
    to: "Sofmir — logotip dizayni: mebel furniturasi do'koni",
  },
  "velzo-brend-tizimi": {
    from: "Velzo Brend Tizimi: Jon Branding bilan kuchli identika",
    to: "Velzo — brendbuk: moylash materiallari brendi",
  },
};

export function correctPortfolioProject<T extends PortfolioProject>(project: T): T {
  const metaTitle = CASE_META_TITLES[project.slug];
  return correctStaleText(
    metaTitle && project.metaTitle === metaTitle.from ? { ...project, metaTitle: metaTitle.to } : project,
  );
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
