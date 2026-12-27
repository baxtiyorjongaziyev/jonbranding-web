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
  industry?: string;
  title: string;
  serviceHref: string;
  serviceName: string;
  keywords: string[];
};

// Klasterlar ma'lumoti: "# id | /xizmatlar/... | xizmat nomi | kalit1; kalit2", keyin seed sarlavhalar.
const CLUSTER_DATA = `
# logotip | /xizmatlar/logo-dizayni | Logotip dizayni | logotip narxi Toshkent; logotip dizayni; logo buyurtma qilish
Toshkentda logotip narxi nimaga bog‘liq va qancha byudjet kerak
Logotip buyurtma qilishdan oldin tayyorlanadigan 7 ta savol
Arzon logotip va professional logotip: farq qayerda ko‘rinadi
Logotip qaysi formatlarda topshirilishi kerak: SVG, PDF, PNG
Kichik biznes uchun logotip: belgi, yozuv yoki kombinatsiya
Logotipni qanday baholash kerak: 6 ta amaliy mezon
Logotip dizayni necha kunda tayyor bo‘ladi va jarayon qanday
Logotipni yangilash vaqti kelganini bildiruvchi belgilar

# qadoq | /xizmatlar/qadoq-dizayni | Qadoq dizayni | qadoq dizayni; upakovka dizayni; etiketka dizayni
Qadoq dizayni: mahsulot polkada bir necha soniyada qanday tanlanadi
Etiketka dizaynida majburiy ma’lumotlar va ularni chiroyli joylash
Qadoq dizayni narxi va ishlab chiqarishga tayyor fayl nimadan iborat
Dieline nima va nega bosmaxonaga u kerak
Oziq-ovqat mahsuloti uchun qadoq: rang va shrift tanlash
Qadoq seriyasini bir uslubda qanday kengaytirish mumkin
Marketplace uchun qadoq va rasm: Uzum va boshqa platformalar
Qadoqni qayta dizayn qilishda xaridorni yo‘qotmaslik yo‘llari

# patent | /xizmatlar/patent | Tovar belgisini ro‘yxatdan o‘tkazish | tovar belgisini ro‘yxatdan o‘tkazish; patent olish; brend nomini himoya qilish
O‘zbekistonda tovar belgisini ro‘yxatdan o‘tkazish bosqichlari
Tovar belgisi uchun MKTU sinfini qanday tanlash kerak
Patent olishdan oldin o‘xshash belgilarni tekshirish nega shart
Tovar belgisi ro‘yxatdan o‘tmasa biznes nimani yo‘qotadi
Tezkor va oddiy ro‘yxatdan o‘tkazish: muddat va narx farqi
Logotipni emas, nomni himoya qilish: qaysi biri muhimroq
Tovar belgisi rad etilishining eng ko‘p uchraydigan sabablari
Xorijiy bozorga chiqishda tovar belgisini himoya qilish

# brendbuk | /xizmatlar/brandbook | Brendbuk | brendbuk; brandbook; brend qo‘llanmasi
Brendbuk nima va unda qaysi bo‘limlar bo‘lishi kerak
Brendbuk va guideline farqi: biznesga qaysi biri kerak
Brendbuk bo‘lmasa filiallar va dizaynerlar qanday adashadi
Brendbuk narxi va tayyorlash muddati nimaga bog‘liq
Brendbukdan jamoa haqiqatda foydalanishi uchun 5 ta qoida
Franshiza uchun brendbuk: nimalarni qat’iy belgilash kerak
Brendbukda ovoz ohangi va matn qoidalari bo‘limi
Eski brendbukni yangilash kerakligini qanday bilish mumkin

# neyming | /xizmatlar/neyming | Neyming | brend nomi; neyming; kompaniya nomi tanlash
Brend nomini tanlash: yaxshi nomning 6 ta belgisi
Neyming jarayoni qanday o‘tadi: brifdan huquqiy tekshiruvgacha
Nom tanlashda eng ko‘p qilinadigan xatolar
O‘zbek, rus va ingliz tilida bir xil yaxshi eshitiladigan nom
Domen va ijtimoiy tarmoq nomi band bo‘lsa nima qilish kerak
Nomni ro‘yxatdan o‘tkazish mumkinligini oldindan tekshirish
Restoran va kafe uchun nom tanlash
Mahsulot nomi va kompaniya nomi: qachon alohida bo‘lishi kerak

# firma-uslubi | /xizmatlar/firmenniy-stil | Firma uslubi | firma uslubi; korporativ uslub; firmenniy stil
Firma uslubi nimadan iborat: logotipdan tashqari elementlar
Logotip va firma uslubi farqi: qachon faqat logotip yetmaydi
Firma uslubi uchun rang palitrasi qanday tanlanadi
Korporativ shrift tanlash: o‘qilishi va kirill-lotin muammosi
Firma uslubi qaysi maketlarda sinab ko‘riladi
Ijtimoiy tarmoqlar uchun firma uslubi shablonlari
Firma uslubi narxi va paket tarkibi nimaga bog‘liq
Startap uchun minimal firma uslubi: nimadan boshlash kerak

# posm | /xizmatlar/posm-materiallar | POSM materiallar | POSM; reklama materiallari; savdo nuqtasi dizayni
POSM materiallar nima va savdo nuqtasida qanday ishlaydi
Voblerlar, stoperlar va shelf-talker: qaysi biri qachon kerak
Do‘kon polkasida mahsulotni ajratib ko‘rsatadigan POSM
POSM dizaynida bosma va material tanlash xatolari
Aksiya uchun POSM to‘plami: nimalar kiradi
Distribyutor bilan POSM bo‘yicha qanday kelishish kerak
Kassa oldi zonasi uchun POSM yechimlari
POSM samarasini qanday tekshirish mumkin

# car-wrap | /xizmatlar/car-wrap-design | Avtomobil brendlash (car wrap) | car wrap; avtomobil brendlash; mashinaga reklama
Avtomobil brendlash: mashina qanday qilib harakatlanuvchi reklamaga aylanadi
Car wrap dizaynida o‘qiladigan masofa va kontrast
Yetkazib berish xizmati uchun mashina brendlash
To‘liq va qisman oklejka: qaysi biri biznesga mos
Car wrap uchun plyonka va bosma sifatini qanday tanlash
Avtomobil brendlashda telefon raqami va QR-kod joylashuvi
Avtopark brendlash: bir xil uslubni saqlash
Mashina brendlash dizayni necha kunda tayyorlanadi

# targeting | /xizmatlar/targeting | Targeting reklama | targeting reklama; targetolog xizmati; Instagram reklama
Targeting reklama nima va oddiy “ko‘tarish” tugmasidan farqi
Instagram reklamasi uchun auditoriya qanday tanlanadi
Reklama byudjeti va targetolog xizmati haqi: ikkalasi nega alohida
Bitta ariza narxi qanday hisoblanadi va uni nima oshiradi
Piksel nima va saytga nega o‘rnatiladi
Telegram Ads qanday ishlaydi va kimlarga mos keladi
Targetologdan qanday hisobot so‘rash kerak: 5 ta ko‘rsatkich
Reklama ishlamayotganini bildiruvchi belgilar va birinchi tekshiruvlar
`;

/** Ko'p qatorli matn -> bo'sh bo'lmagan qatorlar ro'yxati. */
const lines = (text: string) => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

function parseClusters(data: string): TopicCluster[] {
  return data
    .split(/^# /m)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const [header, ...seeds] = lines(chunk);
      const [id, serviceHref, serviceName, keywords] = header.split('|').map((part) => part.trim());
      return { id, serviceHref, serviceName, keywords: keywords.split(';').map((k) => k.trim()), seeds };
    });
}

export const TOPIC_CLUSTERS: TopicCluster[] = parseClusters(CLUSTER_DATA);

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
      industry,
      id: `${cluster.id}-soha-${index + 1}`,
      title: `${industry} uchun ${cluster.serviceName.toLowerCase()}: amaliy yo‘riqnoma`,
    }));
    return [...seeded, ...angled];
  });
}

export type ExistingPost = { title?: string; slug?: string; autopilotTopicId?: string };

// Avtomatdan oldingi qo‘llanmalar shu savollarga boshqa sarlavha bilan javob beradi.
// Faqat tegishli maqola mavjud bo‘lsa, rejaning shu bandini o‘tkazib yuboramiz.
const GUIDE_BY_TOPIC: Record<string, string> = {
  'neyming-1': 'kuchli-brend-nomini-tanlash-uchun-7-qoida',
  'neyming-2': 'naming-jarayoni',
  'neyming-8': 'kompaniya-va-mahsulot-nomi',
  'car-wrap-4': 'avtomobilni-toliq-yoki-qisman-brendlash',
  'brendbuk-1': 'brendbuk-nima',
  'firma-uslubi-1': 'brend-identifikatsiyasi-nima',
  'firma-uslubi-3': 'brend-uchun-ranglar-palitrasi',
  'patent-1': 'tovar-belgisini-royxatdan-otkazish-qollanma',
  'patent-8': 'xalqaro-patentlash-madrid-tizimi-2026',
};

function sameSubject(topic: BlogTopic, text: string): boolean {
  const normalized = normalizeTitle(text);
  if (normalized === normalizeTitle(topic.title)) return true;
  if (titleSimilarity(topic.title, text) < DUPLICATE_THRESHOLD) return false;
  // Bitta umumiy so‘z yetmaydi, masalan, «brendbuk nima» va «brendbuk narxi».
  if (tokens(text).size < 2 || tokens(topic.title).size < 2) return false;
  if (!topic.industry) return true;
  return normalized.includes(normalizeTitle(topic.industry)) && normalized.includes(normalizeTitle(topic.serviceName));
}

export function isDuplicateTopic(topic: BlogTopic, existing: ExistingPost[]): boolean {
  const planned = topic.id.startsWith('manual-')
    ? allTopics().find((item) => normalizeTitle(item.title) === normalizeTitle(topic.title))
    : undefined;
  const intent = planned ?? topic;
  return existing.some(
    (post) =>
      post.autopilotTopicId === topic.id ||
      post.autopilotTopicId === intent.id ||
      (post.slug && post.slug === GUIDE_BY_TOPIC[intent.id]) ||
      (post.title ? sameSubject(intent, post.title) : false) ||
      (post.slug ? sameSubject(intent, post.slug.replace(/-/g, ' ')) : false),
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
    score: Math.max(...[cluster.serviceName, ...cluster.keywords, ...cluster.seeds].map((k) => titleSimilarity(title, k))),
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
