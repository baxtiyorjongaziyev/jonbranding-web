// Blog avtomati uchun mavzu rejasi: kalit so'z klasterlari va takrorsiz tanlash.
// Har klaster bitta /xizmatlar/* sahifaga bog'langan — maqola o'sha sahifaga ichki havola beradi.

export type TopicCluster = {
  id: string;
  /** Maqolada albatta bo'lishi kerak bo'lgan ichki havola (lokal yo'l, til prefiksisiz). */
  serviceHref: string;
  serviceName: string;
  /** Klasterning asosiy qidiruv iboralari — promptga beriladi. */
  keywords: string[];
  seeds: string[];
};

export type BlogTopic = {
  /** Barqaror identifikator: Sanity'dagi `autopilotTopicId` bilan solishtiriladi. */
  id: string;
  clusterId: string;
  title: string;
  serviceHref: string;
  serviceName: string;
  keywords: string[];
};

/** Ko'p qatorli matn → bo'sh bo'lmagan qatorlar ro'yxati. */
const lines = (text: string) => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

export const TOPIC_CLUSTERS: TopicCluster[] = [
  {
    id: 'logotip',
    serviceHref: '/xizmatlar/logo-dizayni',
    serviceName: 'Logotip dizayni',
    keywords: ['logotip narxi Toshkent', 'logotip dizayni', 'logo buyurtma qilish'],
    seeds: lines(`
      Toshkentda logotip narxi nimaga bog‘liq va qancha byudjet kerak
      Logotip buyurtma qilishdan oldin tayyorlanadigan 7 ta savol
      Arzon logotip va professional logotip: farq qayerda ko‘rinadi
      Logotip qaysi formatlarda topshirilishi kerak: SVG, PDF, PNG
      Kichik biznes uchun logotip: belgi, yozuv yoki kombinatsiya
      Logotipni qanday baholash kerak: 6 ta amaliy mezon
      Logotip dizayni necha kunda tayyor bo‘ladi va jarayon qanday
      Logotipni yangilash vaqti kelganini bildiruvchi belgilar
    `),
  },
  {
    id: 'qadoq',
    serviceHref: '/xizmatlar/qadoq-dizayni',
    serviceName: 'Qadoq dizayni',
    keywords: ['qadoq dizayni', 'upakovka dizayni', 'etiketka dizayni'],
    seeds: lines(`
      Qadoq dizayni: mahsulot polkada 3 soniyada qanday tanlanadi
      Etiketka dizaynida majburiy ma’lumotlar va ularni chiroyli joylash
      Qadoq dizayni narxi va ishlab chiqarishga tayyor fayl nimadan iborat
      Dieline nima va nega bosmaxonaga u kerak
      Oziq-ovqat mahsuloti uchun qadoq: rang va shrift tanlash
      Qadoq seriyasini bir uslubda qanday kengaytirish mumkin
      Marketplace uchun qadoq va rasm: Uzum va boshqa platformalar
      Qadoqni qayta dizayn qilishda xaridorni yo‘qotmaslik yo‘llari
    `),
  },
  {
    id: 'patent',
    serviceHref: '/xizmatlar/patent',
    serviceName: 'Tovar belgisini ro‘yxatdan o‘tkazish',
    keywords: ['tovar belgisini ro‘yxatdan o‘tkazish', 'patent olish', 'brend nomini himoya qilish'],
    seeds: lines(`
      O‘zbekistonda tovar belgisini ro‘yxatdan o‘tkazish bosqichlari
      Tovar belgisi uchun MKTU sinfini qanday tanlash kerak
      Patent olishdan oldin o‘xshash belgilarni tekshirish nega shart
      Tovar belgisi ro‘yxatdan o‘tmasa biznes nimani yo‘qotadi
      Tezkor va oddiy ro‘yxatdan o‘tkazish: muddat va narx farqi
      Logotipni emas, nomni himoya qilish: qaysi biri muhimroq
      Tovar belgisi rad etilishining eng ko‘p uchraydigan sabablari
      Xorijiy bozorga chiqishda tovar belgisini himoya qilish
    `),
  },
  {
    id: 'brendbuk',
    serviceHref: '/xizmatlar/brandbook',
    serviceName: 'Brendbuk',
    keywords: ['brendbuk', 'brandbook', 'brend qo‘llanmasi'],
    seeds: lines(`
      Brendbuk nima va unda qaysi bo‘limlar bo‘lishi kerak
      Brendbuk va guideline farqi: biznesga qaysi biri kerak
      Brendbuk bo‘lmasa filiallar va dizaynerlar qanday adashadi
      Brendbuk narxi va tayyorlash muddati nimaga bog‘liq
      Brendbukdan jamoa haqiqatda foydalanishi uchun 5 ta qoida
      Franshiza uchun brendbuk: nimalarni qat’iy belgilash kerak
      Brendbukda ovoz ohangi va matn qoidalari bo‘limi
      Eski brendbukni yangilash kerakligini qanday bilish mumkin
    `),
  },
  {
    id: 'neyming',
    serviceHref: '/xizmatlar/neyming',
    serviceName: 'Neyming',
    keywords: ['brend nomi', 'neyming', 'kompaniya nomi tanlash'],
    seeds: lines(`
      Brend nomini tanlash: yaxshi nomning 6 ta belgisi
      Neyming jarayoni qanday o‘tadi: brifdan huquqiy tekshiruvgacha
      Nom tanlashda eng ko‘p qilinadigan xatolar
      O‘zbek, rus va ingliz tilida bir xil yaxshi eshitiladigan nom
      Domen va ijtimoiy tarmoq nomi band bo‘lsa nima qilish kerak
      Nomni ro‘yxatdan o‘tkazish mumkinligini oldindan tekshirish
      Restoran va kafe uchun nom tanlash
      Mahsulot nomi va kompaniya nomi: qachon alohida bo‘lishi kerak
    `),
  },
  {
    id: 'firma-uslubi',
    serviceHref: '/xizmatlar/firmenniy-stil',
    serviceName: 'Firma uslubi',
    keywords: ['firma uslubi', 'korporativ uslub', 'firmenniy stil'],
    seeds: lines(`
      Firma uslubi nimadan iborat: logotipdan tashqari elementlar
      Logotip va firma uslubi farqi: qachon faqat logotip yetmaydi
      Firma uslubi uchun rang palitrasi qanday tanlanadi
      Korporativ shrift tanlash: o‘qilishi va kirill-lotin muammosi
      Firma uslubi qaysi maketlarda sinab ko‘riladi
      Ijtimoiy tarmoqlar uchun firma uslubi shablonlari
      Firma uslubi narxi va paket tarkibi nimaga bog‘liq
      Startap uchun minimal firma uslubi: nimadan boshlash kerak
    `),
  },
  {
    id: 'posm',
    serviceHref: '/xizmatlar/posm-materiallar',
    serviceName: 'POSM materiallar',
    keywords: ['POSM', 'reklama materiallari', 'savdo nuqtasi dizayni'],
    seeds: lines(`
      POSM materiallar nima va savdo nuqtasida qanday ishlaydi
      Voblerlar, stoperlar va shelf-talker: qaysi biri qachon kerak
      Do‘kon polkasida mahsulotni ajratib ko‘rsatadigan POSM
      POSM dizaynida bosma va material tanlash xatolari
      Aksiya uchun POSM to‘plami: nimalar kiradi
      Distribyutor bilan POSM bo‘yicha qanday kelishish kerak
      Kassa oldi zonasi uchun POSM yechimlari
      POSM samarasini qanday tekshirish mumkin
    `),
  },
  {
    id: 'car-wrap',
    serviceHref: '/xizmatlar/car-wrap-design',
    serviceName: 'Avtomobil brendlash (car wrap)',
    keywords: ['car wrap', 'avtomobil brendlash', 'mashinaga reklama'],
    seeds: lines(`
      Avtomobil brendlash: mashina qanday qilib harakatlanuvchi reklamaga aylanadi
      Car wrap dizaynida o‘qiladigan masofa va kontrast
      Yetkazib berish xizmati uchun mashina brendlash
      To‘liq va qisman oklejka: qaysi biri biznesga mos
      Car wrap uchun plyonka va bosma sifatini qanday tanlash
      Avtomobil brendlashda telefon raqami va QR-kod joylashuvi
      Avtopark brendlash: bir xil uslubni saqlash
      Mashina brendlash dizayni necha kunda tayyorlanadi
    `),
  },
];

/** Seed'lar tugagach ishlatiladigan soha burchaklari. */
const INDUSTRY_ANGLES = [
  'restoran va kafe',
  'tibbiy klinika',
  'IT kompaniya',
  'ishlab chiqaruvchi korxona',
  'o‘quv markazi',
  'qurilish kompaniyasi',
  'go‘zallik saloni',
  'onlayn do‘kon',
];

export function normalizeTitle(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’ʻʼ`']/g, '')
    .replace(/[^a-z0-9а-яёўқғҳ\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP_WORDS = new Set(['va', 'uchun', 'qanday', 'nima', 'nega', 'bilan', 'qaysi', 'kerak', 'biri', 'emas', 'qachon']);

function tokens(text: string): Set<string> {
  return new Set(
    normalizeTitle(text)
      .split(' ')
      // O'zbek qo'shimchalari (-ni, -ning, -lar) solishtirishni buzmasligi uchun 5 harfgacha kesamiz.
      .filter((word) => word.length > 2 && !STOP_WORDS.has(word))
      .map((word) => word.slice(0, 5)),
  );
}

/** Ikki sarlavha o'xshashligi (Jaccard, 0..1). */
export function titleSimilarity(a: string, b: string): number {
  const ta = tokens(a);
  const tb = tokens(b);
  if (!ta.size || !tb.size) return 0;
  let common = 0;
  ta.forEach((word) => {
    if (tb.has(word)) common += 1;
  });
  return common / (ta.size + tb.size - common);
}

export const DUPLICATE_THRESHOLD = 0.5;

export function allTopics(): BlogTopic[] {
  return TOPIC_CLUSTERS.flatMap((cluster) => {
    const base = { clusterId: cluster.id, serviceHref: cluster.serviceHref, serviceName: cluster.serviceName, keywords: cluster.keywords };
    const seeded = cluster.seeds.map((title, index) => ({ ...base, id: `${cluster.id}-${index + 1}`, title }));
    const angled = INDUSTRY_ANGLES.map((industry, index) => ({
      ...base,
      id: `${cluster.id}-soha-${index + 1}`,
      title: `${industry} uchun ${cluster.serviceName.toLowerCase()}: amaliy yo‘riqnoma`,
    }));
    return [...seeded, ...angled];
  });
}

export type ExistingPost = { title?: string; slug?: string; autopilotTopicId?: string };

export function isDuplicateTopic(topic: BlogTopic, existing: ExistingPost[]): boolean {
  return existing.some(
    (post) =>
      post.autopilotTopicId === topic.id ||
      (post.title ? titleSimilarity(topic.title, post.title) >= DUPLICATE_THRESHOLD : false) ||
      (post.slug ? titleSimilarity(topic.title, post.slug.replace(/-/g, ' ')) >= DUPLICATE_THRESHOLD : false),
  );
}

/**
 * Kunga qarab klasterni aylantiradi (har kuni boshqa xizmat), klaster ichida
 * birinchi takror bo'lmagan mavzuni oladi. Hammasi band bo'lsa — null.
 */
export function pickTopic(existing: ExistingPost[], now: Date = new Date()): BlogTopic | null {
  const topics = allTopics();
  const dayIndex = Math.floor(now.getTime() / 86_400_000);
  for (let offset = 0; offset < TOPIC_CLUSTERS.length; offset += 1) {
    const cluster = TOPIC_CLUSTERS[(dayIndex + offset) % TOPIC_CLUSTERS.length];
    const candidate = topics.find((topic) => topic.clusterId === cluster.id && !isDuplicateTopic(topic, existing));
    if (candidate) return candidate;
  }
  return null;
}

/** `?topic=` bilan qo'lda berilgan mavzu uchun mos klasterni taxmin qiladi. */
export function topicFromTitle(title: string): BlogTopic {
  const scored = TOPIC_CLUSTERS.map((cluster) => ({
    cluster,
    score: Math.max(...[cluster.serviceName, ...cluster.keywords].map((k) => titleSimilarity(title, k))),
  })).sort((a, b) => b.score - a.score);
  const cluster = scored[0].cluster;
  return {
    id: `manual-${normalizeTitle(title).replace(/\s+/g, '-').slice(0, 60)}`,
    clusterId: cluster.id,
    title,
    serviceHref: cluster.serviceHref,
    serviceName: cluster.serviceName,
    keywords: cluster.keywords,
  };
}
