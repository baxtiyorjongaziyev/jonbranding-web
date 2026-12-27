// Model (Oisha / Gemini) ishlamaganda zaxira tavsiya: faqat TXXT ro'yxati va sinf sarlavhalari
// bo'yicha kalit so'z qidiruvi. Model kabi aqlli emas, lekin mijoz "ishlamadi" xatosini ko'rmaydi.
import { CLASS_TITLES, RELATED_CLASSES, classTitle, itemNames, type ClassRecommendation, type ClassRole, type TxxtItem, type TxxtItems, type TxxtLang } from './recommend';

const CYRILLIC: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'o', ж: 'j', з: 'z', и: 'i', й: '', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh',
  ъ: '', ы: 'i', ь: '', э: 'e', ю: 'u', я: 'a', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h',
};

/**
 * Lotin va kirill yozuvini bitta shaklga keltiradi: "parfumeriya", "parfyumeriya" va "парфюмерия"
 * bir xil bo'ladi. Faqat solishtirish uchun — mijozga ko'rsatilmaydi.
 */
export function normalizeWord(word: string): string {
  return [...word.toLowerCase()]
    .map((char) => CYRILLIC[char] ?? char)
    .join('')
    .replace(/[‘’ʻʼ'`]/g, '')
    .replace(/kh/g, 'x')
    .replace(/y/g, '');
}

/**
 * Biznesning turini emas, shaklini bildiradigan so'zlar: ular sinfni ajratmaydi
 * ("qurilish kompaniyasi" — qurilish, "kiyim ishlab chiqarish" — kiyim).
 */
const GENERIC = new Set(
  [
    'va', 'bilan', 'uchun', 'ham', 'kompaniya', 'kompaniyasi', 'firma', 'firmasi', 'mchj', 'biznes', 'biznesi', 'dokon', 'dokoni',
    'magazin', 'markaz', 'markazi', 'savdo', 'savdosi', 'sotish', 'sotuv', 'ishlab', 'chiqarish', 'xizmat', 'xizmati', 'xizmatlari',
    'xizmatlar', 'mahsulot', 'mahsulotlari', 'mahsulotlar', 'brend', 'brendi', 'onlayn', 'internet',
    'компания', 'фирма', 'ооо', 'бизнес', 'магазин', 'центр', 'торговля', 'продажа', 'производство', 'услуги', 'товары', 'бренд', 'онлайн', 'для',
  ].map((word) => normalizeWord(word)),
);

/**
 * Ro'yxatda yo'q yoki boshqa sinfga adashtiradigan so'zlar uchun qo'lda berilgan ishora
 * (normalizeWord shaklida, so'z boshi bo'yicha). Masalan "stomatologiya" ro'yxatda faqat 10-sinf
 * asboblarida uchraydi, lekin biznes — 44-sinf xizmati. Iboralar bo'sh joy bilan yoziladi.
 */
const HINTS: Array<[string, number[], number]> = [
  ['kafe', [43], 40],
  ['odejd', [25], 40],
  ['stomatolog', [44], 40],
  ['dorixona', [5], 40],
  ['apteka', [5], 40],
  ['maishi kimo', [3], 40],
  ['bitovaa xim', [3], 40],
  ['bosmaxona', [40], 40],
  ['tipografi', [40], 40],
  ['poligrafi', [40], 40],
  ['produkt', [29, 30], 40],
  ['oziq ovqat', [29, 30], 40],
  ['avtoservis', [37], 40],
  ['avtoremont', [37], 40],
  ['turist', [39], 40],
  ['turizm', [39], 40],
  ['turagent', [39], 40],
  ['saohat', [39], 40],
  ['puteshestv', [39], 40],
  // Do'kon so'zlari umumiy: aniq mahsulot bo'lsa u ustun turadi, bo'lmasa — savdo (35).
  ['internet', [35], 12],
  ['dokon', [35], 12],
  ['magazin', [35], 12],
  ['onlan', [35], 12],
  ['marketpleis', [35], 12],
];

/**
 * Ro'yxat faqat o'zbekcha va ruscha: inglizcha so'zni u bilan solishtirish tasodifiy sinf beradi
 * ("Cafe and delivery" — 7 va 10). Shuning uchun en/zh da faqat shu aniq so'zlar; topilmasa — bo'sh.
 */
const FOREIGN_HINTS: Array<[RegExp, number]> = [
  [/\b(cafe|café|restaurant|coffee shop|hotel)|咖啡馆|餐厅|餐馆|酒店/i, 43],
  [/\b(cloth(es|ing)|apparel|footwear|shoes)\b|服装|童装|鞋/i, 25],
  [/\b(online store|online shop|e-?commerce|marketplace|retail)|网店|电商|零售/i, 35],
  [/\b(training|education|courses?|school)\b|培训|教育|学校/i, 41],
  [/\b(beauty salon|clinic|dental|dentist)|美容院|诊所|牙科/i, 44],
  [/\b(construction|car repair)\b|建筑公司|汽车维修/i, 37],
  [/\b(delivery|logistics|travel agency)\b|外卖|物流|旅行社/i, 39],
  [/\b(cosmetics|perfume)|化妆品|香水/i, 3],
  [/\bfurniture\b|家具/i, 20],
];

/**
 * Soha so'zlari bo'yicha qo'shimcha ball va qaysi so'zlar soha so'zi bo'lib ishlatilgani.
 * Ishlatilgan so'zlar keyin "mahsulot so'zlari"dan chiqariladi: "стоматологические инструменты"da
 * "инструменты" o'z sinfini (10) asosiy qilib saqlab qolishi kerak.
 */
function hintScores(text: string): { scores: Map<number, number>; used: string[] } {
  const normalized = ` ${text
    .toLowerCase()
    .split(/[^\p{L}\p{N}'‘’ʻʼ`]+/u)
    .map(normalizeWord)
    .filter(Boolean)
    .join(' ')}`;
  const scores = new Map<number, number>();
  const used: string[] = [];
  for (const [prefix, classes, weight] of HINTS) {
    if (!normalized.includes(` ${prefix}`)) continue;
    used.push(...prefix.split(' '));
    for (const n of classes) scores.set(n, Math.max(scores.get(n) ?? 0, weight));
  }
  return { scores, used };
}

function words(text: string): string[] {
  return [
    ...new Set(
      text
        .toLowerCase()
        .replace(/[‘’ʻʼ'`]/g, '')
        .split(/[^\p{L}\p{N}]+/u)
        .map(normalizeWord)
        .filter((word) => word.length >= 3),
    ),
  ];
}

type Stem = { text: string; exact: boolean };

/**
 * Mijoz yozgan so'zlar (umumiy so'zlarsiz). 3 harfli so'z ("non", "choy") faqat aynan o'zi bilan
 * solishtiriladi, aks holda juda ko'p narsaga mos keladi.
 */
function queryWords(text: string): string[] {
  return words(text).filter((word) => !GENERIC.has(word));
}

/**
 * Qidiruv o'zaklari: so'zning o'zi va qo'shimchasi kesilgan qisqa o'zak. To'liq so'z mosligi
 * ikki baravar og'irroq ("klinika" 44-sinfga, "klin" esa ruscha "клинки"ga — 8-sinfga ham tushadi),
 * lekin qisqa o'zak tashlab yuborilmaydi: "одежды" → "одеж" 25-sinfdagi "одежда"ni topishi kerak.
 */
type Word = { full: Stem; short?: Stem };
function stemsFor(word: string): Word {
  if (word.length <= 3) return { full: { text: word, exact: true } };
  const short = word.slice(0, Math.max(4, word.length - 3));
  return { full: { text: word, exact: false }, short: short === word ? undefined : { text: short, exact: false } };
}

type Indexed = { item: TxxtItem; words: string[] };
let cache: { source: TxxtItems; index: Record<number, Indexed[]>; titles: Record<number, string[]> } | null = null;

function indexOf(items: TxxtItems) {
  if (cache?.source === items) return cache;
  const index: Record<number, Indexed[]> = {};
  const titles: Record<number, string[]> = {};
  for (let n = 1; n <= 45; n++) {
    index[n] = (items[String(n)] ?? []).map((item) => ({ item, words: words(`${item[1]} ${item[2]}`) }));
    titles[n] = words(CLASS_TITLES[n]);
  }
  cache = { source: items, index, titles };
  return cache;
}

const matches = (list: string[], stem: Stem) => list.some((word) => (stem.exact ? word === stem.text : word.startsWith(stem.text)));

const MAX_ITEMS = 5;
const MAX_CLASSES = 8;

/**
 * Model ishlamaganda: sinflarni kalit so'z mosligi bo'yicha tartiblaydi.
 * Sarlavhadagi moslik ro'yxatdagi bitta tovardan kuchliroq (mijoz umumiy so'z yozadi: "parfumeriya", "kafe").
 * Topilmasa bo'sh ro'yxat qaytaradi.
 */
export function localRecommendation(industry: string, items: TxxtItems, lang: TxxtLang = 'uz'): ClassRecommendation[] {
  if (lang === 'en' || lang === 'zh') {
    return FOREIGN_HINTS.filter(([pattern]) => pattern.test(industry))
      .slice(0, 3)
      .map(([, number]) => ({ number, title: classTitle(number, lang), role: 'asosiy' as const, reason: '', items: [] }));
  }
  const { index, titles } = indexOf(items);
  const query = [...new Map(queryWords(industry).map((word) => [word, stemsFor(word)] as const)).values()];
  const { scores: hints, used } = hintScores(industry);
  if (!query.length && !hints.size) return [];
  const isHint = (w: Word) => used.some((piece) => w.full.text.startsWith(piece));
  const hit = (list: string[], w: Word) => matches(list, w.full) || (w.short ? matches(list, w.short) : false);

  const scored: Array<{ number: number; score: number; product: number; found: TxxtItem[] }> = [];
  for (let n = 1; n <= 45; n++) {
    let score = 0;
    let product = 0;
    for (const w of query) {
      const part = (stem: Stem) =>
        (matches(titles[n], stem) ? 10 : 0) + Math.min(index[n].reduce((c, e) => c + (matches(e.words, stem) ? 1 : 0), 0), 10);
      const points = Math.max(2 * part(w.full), w.short ? part(w.short) : 0);
      score += points;
      if (!isHint(w)) product += points;
    }
    score += hints.get(n) ?? 0;
    if (!score) continue;
    const found = index[n]
      .map((entry) => ({ item: entry.item, hits: query.reduce((sum, w) => sum + (matches(entry.words, w.full) ? 2 : hit(entry.words, w) ? 1 : 0), 0) }))
      .filter((entry) => entry.hits > 0)
      .sort((a, b) => b.hits - a.hits || a.item[1].length - b.item[1].length)
      .slice(0, MAX_ITEMS)
      .map((entry) => entry.item);
    scored.push({ number: n, score, product, found });
  }
  if (!scored.length) return [];
  scored.sort((a, b) => b.score - a.score || a.number - b.number);

  // Asosiy: eng kuchli sinf va unga yaqin kuchdagilar (ko'pi bilan 3 ta). Soha so'zi bonusi
  // mijoz aniq yozgan mahsulotni siqib chiqarmasin: soha so'zidan tashqari so'zlarda eng kuchli
  // sinf ham asosiyda qoladi ("туристическая одежда" → 39 va 25).
  const top = scored[0].score;
  const topProduct = Math.max(...scored.map((entry) => entry.product));
  const main = scored
    .filter((entry) => entry.score >= top * 0.6 || (hints.size > 0 && topProduct > 0 && entry.product >= topProduct * 0.6))
    .slice(0, 3);
  const roles = new Map<number, ClassRole>(main.map((entry) => [entry.number, 'asosiy']));
  for (const entry of main) {
    for (const role of ['yordamchi', 'qoshimcha'] as const) {
      // "yordamchi" "qoshimcha"dan kuchli: boshqa asosiy sinf uni talab qilsa, rol ko'tariladi.
      for (const n of RELATED_CLASSES[entry.number]?.[role] ?? []) if (!roles.has(n) || (role === 'yordamchi' && roles.get(n) === 'qoshimcha')) roles.set(n, role);
    }
  }

  const found = new Map(scored.map((entry) => [entry.number, entry.found]));
  const order: ClassRole[] = ['asosiy', 'yordamchi', 'qoshimcha'];
  return [...roles.entries()]
    .sort(([a, roleA], [b, roleB]) => order.indexOf(roleA) - order.indexOf(roleB) || a - b)
    .slice(0, MAX_CLASSES)
    .map(([number, role]) => ({
      number,
      title: classTitle(number, lang),
      role,
      // Sabab matni sahifada locale'dan olinadi (advisorLocalReason_*), 4 tilda.
      reason: '',
      items: itemNames(found.get(number) ?? [], lang),
    }));
}
