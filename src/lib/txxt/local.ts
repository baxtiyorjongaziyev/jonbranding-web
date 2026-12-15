// Model (Oisha / Gemini) ishlamaganda zaxira tavsiya: faqat TXXT ro'yxati va sinf sarlavhalari
// bo'yicha kalit so'z qidiruvi. Model kabi aqlli emas, lekin mijoz "ishlamadi" xatosini ko'rmaydi.
import { CLASS_TITLES, RELATED_CLASSES, type ClassRecommendation, type ClassRole, type TxxtItem, type TxxtItems } from './recommend';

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
 * Mijoz so'zidan qidiruv o'zagi: qo'shimchalar ("-lar", "-ning", "-ya") tushib qolsa ham topilsin.
 * 3 harfli so'z ("non", "choy") faqat aynan o'zi bilan solishtiriladi, aks holda juda ko'p narsaga mos keladi.
 */
function stems(text: string): Stem[] {
  const seen = new Set<string>();
  const result: Stem[] = [];
  for (const word of words(text)) {
    if (GENERIC.has(word)) continue;
    const stem: Stem = word.length <= 3 ? { text: word, exact: true } : { text: word.slice(0, Math.max(4, word.length - 3)), exact: false };
    if (seen.has(stem.text)) continue;
    seen.add(stem.text);
    result.push(stem);
  }
  return result;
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

/** Ko'p sinfda uchraydigan umumiy so'z ("ishlab chiqarish", "xizmat") sinfni ajratmaydi. */
const COMMON_STEM_CLASSES = 10;

const MAX_ITEMS = 5;
const MAX_CLASSES = 8;

const REASON: Record<'uz' | 'ru', Record<ClassRole, string>> = {
  uz: {
    asosiy: "Faoliyatingiz shu sinfdagi tovar yoki xizmatlarga to'g'ri keladi.",
    yordamchi: 'Odatda asosiy sinf bilan birga himoyalanadi: mahsulotni sotish yoki xizmat ko\'rsatish uchun.',
    qoshimcha: 'Raqobatchi shu yo\'nalishda nomingizni egallab olmasligi uchun tavsiya etiladi.',
  },
  ru: {
    asosiy: 'Ваша деятельность относится к товарам или услугам этого класса.',
    yordamchi: 'Обычно защищается вместе с основным классом: для продажи товара или оказания услуг.',
    qoshimcha: 'Рекомендуется, чтобы конкурент не занял ваше название в этом направлении.',
  },
};

/**
 * Model ishlamaganda: sinflarni kalit so'z mosligi bo'yicha tartiblaydi.
 * Sarlavhadagi moslik ro'yxatdagi bitta tovardan kuchliroq (mijoz umumiy so'z yozadi: "parfumeriya", "kafe").
 * Topilmasa bo'sh ro'yxat qaytaradi.
 */
export function localRecommendation(industry: string, items: TxxtItems, lang: 'uz' | 'ru' = 'uz'): ClassRecommendation[] {
  const query = stems(industry);
  if (!query.length) return [];
  const { index, titles } = indexOf(items);

  // Har bir o'zak qaysi sinflarda uchrashini sanaymiz; umumiy o'zaklar (boshqasi bo'lsa) tashlanadi.
  const classesPerStem = query.map((stem) => {
    let count = 0;
    for (let n = 1; n <= 45; n++) if (matches(titles[n], stem) || index[n].some((entry) => matches(entry.words, stem))) count++;
    return count;
  });
  const specific = query.filter((_, i) => classesPerStem[i] > 0 && classesPerStem[i] <= COMMON_STEM_CLASSES);
  const used = specific.length ? specific : query;

  const scored: Array<{ number: number; score: number; found: TxxtItem[] }> = [];
  for (let n = 1; n <= 45; n++) {
    let score = 0;
    for (const stem of used) {
      const title = matches(titles[n], stem) ? 10 : 0;
      const itemHits = index[n].reduce((count, entry) => count + (matches(entry.words, stem) ? 1 : 0), 0);
      score += title + Math.min(itemHits, 10);
    }
    if (!score) continue;
    const found = index[n]
      .map((entry) => ({ item: entry.item, hits: used.filter((stem) => matches(entry.words, stem)).length }))
      .filter((entry) => entry.hits > 0)
      .sort((a, b) => b.hits - a.hits || a.item[1].length - b.item[1].length)
      .slice(0, MAX_ITEMS)
      .map((entry) => entry.item);
    scored.push({ number: n, score, found });
  }
  if (!scored.length) return [];
  scored.sort((a, b) => b.score - a.score || a.number - b.number);

  // Asosiy: eng kuchli sinf va unga yaqin kuchdagilar (ko'pi bilan 3 ta).
  const top = scored[0].score;
  const main = scored.filter((entry) => entry.score >= top * 0.6).slice(0, 3);
  const roles = new Map<number, ClassRole>(main.map((entry) => [entry.number, 'asosiy']));
  for (const entry of main) {
    for (const role of ['yordamchi', 'qoshimcha'] as const) {
      for (const n of RELATED_CLASSES[entry.number]?.[role] ?? []) if (!roles.has(n)) roles.set(n, role);
    }
  }

  const found = new Map(scored.map((entry) => [entry.number, entry.found]));
  const order: ClassRole[] = ['asosiy', 'yordamchi', 'qoshimcha'];
  return [...roles.entries()]
    .sort(([a, roleA], [b, roleB]) => order.indexOf(roleA) - order.indexOf(roleB) || a - b)
    .slice(0, MAX_CLASSES)
    .map(([number, role]) => ({
      number,
      title: CLASS_TITLES[number],
      role,
      reason: REASON[lang][role],
      items: (found.get(number) ?? []).map((item) => ({ position: item[0], name: lang === 'ru' ? item[2] : item[1] })),
    }));
}
