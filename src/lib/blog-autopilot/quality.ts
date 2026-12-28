// E'londan oldingi avtomatik sifat qo'riqchisi. Bitta muammo bo'lsa ham maqola
// e'lon qilinmaydi: qoralama bo'lib qoladi va egasiga Telegram xabari boradi.
import { CLIENTS_COUNT, FOUNDED_YEAR, PROJECTS_COUNT, yearsOfExperience } from '@/lib/company-facts';
import { RAW_HTML } from '@/lib/blog-inline';
import { FABRICATED_CLIENTS } from '@/lib/fabricated-clients';
import { findWrongDurations } from './official-durations';

export type GeneratedArticle = {
  title: string;
  description: string;
  /** Markdown matn: "javob birinchi" paragraf bilan boshlanadi. */
  content: string;
  faq: Array<{ question: string; answer: string }>;
  keywords: string[];
};

export type QualityIssue = { code: string; message: string };

export const MIN_WORDS = 900;
export const MIN_FAQ = 3;
export const MAX_PARAGRAPH_WORDS = 95;

// Egasining qarori (2026-11): "yarat-" fe'llari o'rniga aniq fe'l — qilamiz, ishlab chiqamiz, chizamiz.
const BANNED_VERBS = /\byarat(?:amiz|ib\s+beramiz|ib\s+berdik|dik)\b/i;
const JAVON = /\bjavon/i;

/** Apostrof ko'rinishlarini bir xil qiladi: o‘, o’, o' → o'. */
export const normalizeApostrophes = (text: string): string => text.replace(/[‘’`ʻʼ]/g, "'");

// 1-qadam: qidiruvga mos emas, AI shablon sarlavhalari.
export const SLOP_TITLE_PATTERNS: readonly RegExp[] = [
  /sirlarini\s+ochish/i,
  /mukammal\s+qo'llanma/i,
  /to'liq\s+va\s+keng\s+qamrovli/i,
  /muvaffaqiyat\s+poydevori/i,
  /\bunlocking\s+the\s+secrets\b/i,
  /\bcomprehensive\s+guide\b/i,
  /\bultimate\s+guide\b/i,
];

// 2-qadam: "javobgacha 47 soniya" — birinchi paragrafda taqiqlangan suvli kirishlar.
export const INTRO_FLUFF_PATTERNS: readonly RegExp[] = [
  /^bugungi\s+kunda\b/i,
  /^zamonaviy\s+(?:dunyoda|biznesda|bozorda)\b/i,
  /^hozirgi\s+(?:kunda|davrda|vaqtda)\b/i,
  /^tez\s+o'zgar(?:ayotgan|uvchan)\b/i,
  /^raqobat\s+(?:kuchaygan|tobora)\b/i,
  /^hech\s+kimga\s+sir\s+emaski\b/i,
  /^barchamizga\s+ma'lumki\b/i,
  /^har\s+bir\s+tadbirkor\s+biladiki\b/i,
  /^in\s+today's\s+fast-paced\b/i,
];

// 4-qadam: ma'nosiz AI H2 sarlavhalari (People Also Ask savollari o'rniga qo'yiladigan).
export const SLOP_HEADINGS: readonly string[] = [
  'kirish',
  'xulosa',
  'yakun',
  'yakuniy xulosa',
  "umumiy ma'lumot",
  'ahamiyati',
  'asosiy jihatlar',
  'muhim jihatlar',
  'asosiy xulosalar',
  'introduction',
  'conclusion',
  'key considerations',
  'overview',
];

// 6-qadam: AI-slop va ruschadan tarjima kalkalari (delve, crucial, comprehensive, landscape, elevate, robust).
export const CALQUE_PHRASES: readonly string[] = [
  "muhim rol o'ynaydi",
  "shuni ta'kidlash joizki",
  "shuningdek, ta'kidlash kerakki",
  "alohida ta'kidlash lozimki",
  'hech kimga sir emaski',
  'zamonaviy dunyoda',
  'bugungi kunda',
  'kalit rol',
  "e'tiboringizga havola",
  "o'z navbatida",
  'amalga oshirish jarayonida',
  'yuqori darajada muhim',
  'ajralmas qismi hisoblanadi',
  'xulosa qilib aytganda',
  "xulosa o'rnida shuni aytish",
  'yakuniy xulosa sifatida',
  "chuqur o'rganamiz",
  "chuqurroq ko'rib chiqamiz",
  'hal qiluvchi ahamiyatga ega',
  'beqiyos ahamiyatga ega',
  "keng qamrovli qo'llanma",
  "tez o'zgarayotgan bozorda",
  'yangi bosqichga olib chiqadi',
  "yangi cho'qqilarga olib chiqadi",
  'mustahkam poydevor yaratadi',
  'samarali vosita hisoblanadi',
  'delve into',
  'in conclusion',
  'fast-paced landscape',
];
const MAX_CALQUES = 0;

// Model ba'zan apostrofli so'zni bo'lib yuboradi: "bo mezon lishi", "ko mevalib", "ko me'yorda" (2026-12-03, 08, 16).
const GARBLED = /(?<![\w'’‘])(?:bo|ko|qo|o|to|so|yo|ro|uyg|do|bog|ma)\s+(?:mezon|meva|me['’‘]y|me\s)\S*|\bme\s+me\b/i;
// "yetmish foiz", "3 soniyada qaror qiladi" — raqam so'z bilan yozilsa ham manbasiz statistika.
const WORD_STAT = /(?:o['’‘]n|yigirma|o['’‘]ttiz|qirq|ellik|oltmish|yetmish|sakson|to['’‘]qson|yuz)(?:\s+\p{L}+)?\s+foiz/iu;
const SECONDS_STAT = /(?:\d+|\buch|\bbesh|\byetti)(?:\s*[-–—]\s*\d+)?\s+soniya(?:da|\s+(?:ichida|qoidasi|kifoya))/i;
const GUARANTEE = /(?:natija|sotuv|savdo|daromad|patent|ro['’‘]yxatdan)[^.!?\n]{0,60}(?:kafolatla(?:ngan|ydi|ymiz)|kafolat\s+beramiz|kafolatini\s+ta['’‘]minla)/i;

function plainText(article: GeneratedArticle): string {
  return [
    article.title,
    article.description,
    article.content,
    ...article.faq.flatMap((item) => [item.question, item.answer]),
  ].join('\n');
}

export function wordCount(text: string): number {
  return text
    .replace(/[#*_>`\[\]()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
}

function checkFacts(text: string, now: Date): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const years = yearsOfExperience(now);
  const allowed: Record<string, number[]> = {
    mijoz: [CLIENTS_COUNT],
    loyiha: [PROJECTS_COUNT],
    yil: [years],
  };
  const claim = /(\d{1,3}(?: \d{3}){0,3}|\d{1,12}) ?\+? ?(?:dan ortiq |ta )?(mijoz|loyiha|yil(?:lik)?\s+tajriba|yildan\s+beri)/gi;
  for (const match of text.matchAll(claim)) {
    const value = Number(match[1].replace(/\s/g, ''));
    const kind = match[2].toLowerCase().startsWith('mijoz') ? 'mijoz' : match[2].toLowerCase().startsWith('loyiha') ? 'loyiha' : 'yil';
    if (kind === 'yil' && /yildan\s+beri/i.test(match[2]) && value === FOUNDED_YEAR) continue;
    if (!allowed[kind].includes(value)) {
      issues.push({ code: 'UNVERIFIED_NUMBER', message: `Tasdiqlanmagan raqam: "${match[0].trim()}" (faqat company-facts.ts)` });
    }
  }
  const founded = text.match(/(\d{4})-yil(?:da|dan)? (?:beri|tashkil|asos)/i);
  if (founded && Number(founded[1]) !== FOUNDED_YEAR) {
    issues.push({ code: 'UNVERIFIED_NUMBER', message: `Tasdiqlanmagan yil: "${founded[0]}"` });
  }
  if (/\d ?so.?m/i.test(text)) {
    issues.push({ code: 'INVENTED_PRICE', message: 'Aniq narx yozilmaydi — /narxlar sahifasiga havola' });
  }
  if (/\d ?(?:%|foiz)/i.test(text)) {
    issues.push({ code: 'INVENTED_STAT', message: 'Foiz ko‘rinishidagi statistika — manbasiz raqam taqiqlangan' });
  }
  const stat = text.match(WORD_STAT) ?? text.match(SECONDS_STAT);
  if (stat) issues.push({ code: 'INVENTED_STAT', message: `Manbasiz statistika: "${stat[0]}" ("bir necha soniya" kabi raqamsiz yozing)` });
  const guarantee = text.match(GUARANTEE);
  if (guarantee) issues.push({ code: 'GUARANTEE', message: `Natija kafolati berilmaydi: "${guarantee[0]}"` });
  return issues;
}

/** Muddat tekshiruvi uchun bo'laklar: matnda har bir gap, FAQ'da savol javobi bilan. */
export function durationUnits(article: Pick<GeneratedArticle, 'title' | 'description' | 'content' | 'faq'>): string[] {
  return [
    article.title,
    ...[article.description, article.content].flatMap((text) => text.split(/(?<=[.!?])\s+|\n+/)),
    ...article.faq.map((item) => `${item.question} ${item.answer}`),
  ];
}

const SLOP_WEIGHTS: Record<string, number> = {
  SLOP_TITLE: 14,
  INTRO_FLUFF: 14,
  ANSWER_FIRST: 14,
  WALL_OF_TEXT: 14,
  NO_STRUCTURE: 14,
  SLOP_HEADING: 14,
  H2_QUESTIONS: 14,
  CALQUE: 16,
  NO_SERVICE_LINK: 12,
  NO_RELATED_POST_LINK: 8,
};

/** 7 qadamli anti-slop ko'rsatkichi: 0% — toza, 100% — to'liq AI shablon. */
export function calculateSlopScore(issues: readonly QualityIssue[]): number {
  const unique = new Set(issues.map((issue) => issue.code));
  let total = 0;
  for (const code of unique) total += SLOP_WEIGHTS[code] ?? 10;
  return Math.min(100, total);
}

function checkAntiSlopStructure(article: GeneratedArticle): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const normalizedTitle = normalizeApostrophes(article.title);
  const matchedTitle = SLOP_TITLE_PATTERNS.find((pattern) => pattern.test(normalizedTitle));
  if (matchedTitle) {
    issues.push({
      code: 'SLOP_TITLE',
      message: `Sarlavha AI shabloniga o‘xshaydi ("${article.title}") — odam Google'da qidiradigan aniq savol yoki shaklda yozing`,
    });
  }

  const chunks = article.content
    .replace(/\r/g, '')
    .trim()
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  const firstParagraph = chunks[0] ?? '';
  const normalizedIntro = normalizeApostrophes(firstParagraph).replace(/^[*_>\s]+/, '');
  if (INTRO_FLUFF_PATTERNS.some((pattern) => pattern.test(normalizedIntro))) {
    issues.push({
      code: 'INTRO_FLUFF',
      message: 'Birinchi paragraf suvli kirish bilan boshlangan — birinchi gapdayoq aniq javob bering',
    });
  }

  const longParagraph = chunks.find((chunk) => {
    const firstLine = chunk.split('\n')[0]?.trim() ?? '';
    if (/^(?:#{1,6}\s|>|\||[-*]\s|\d+[.)]\s)/.test(firstLine)) return false;
    return wordCount(chunk) > MAX_PARAGRAPH_WORDS;
  });
  if (longParagraph) {
    issues.push({
      code: 'WALL_OF_TEXT',
      message: `Juda uzun abzats (${wordCount(longParagraph)} so‘z, ko‘pi bilan ${MAX_PARAGRAPH_WORDS}) — 2–3 gaplik qisqa abzatslarga bo‘ling`,
    });
  }

  const hasStructure = /(?:^|\n)(?:[-*]\s+\S|\d+[.)]\s+\S|\|.+\||>\s*\[!(?:TIP|EXAMPLE|TAKEAWAY|CHECKLIST|NOTE|IMPORTANT|WARNING)\])/im.test(
    article.content,
  );
  if (!hasStructure) {
    issues.push({
      code: 'NO_STRUCTURE',
      message: 'Matn devorini buzish uchun kamida bitta ro‘yxat, jadval yoki [!TIP]/[!EXAMPLE] bloki qo‘shing',
    });
  }

  const h2Headings = Array.from(article.content.matchAll(/^##\s+(.+)$/gm), (m) => m[1].trim());
  const badH2 = h2Headings.find((heading) => {
    const clean = normalizeApostrophes(heading).toLowerCase().replace(/[:.!?]+$/g, '').trim();
    return SLOP_HEADINGS.includes(clean);
  });
  if (badH2) {
    issues.push({
      code: 'SLOP_HEADING',
      message: `Umumiy AI sarlavhasi ("## ${badH2}") — o‘rniga mijoz Google'da so‘raydigan aniq savol yozing`,
    });
  }

  if (h2Headings.length >= 2) {
    const questionCount = h2Headings.filter((heading) => heading.includes('?')).length;
    if (questionCount < Math.ceil(h2Headings.length / 2)) {
      issues.push({
        code: 'H2_QUESTIONS',
        message: `## bo‘limlarning kamida yarmi savol (? bilan) bo‘lsin (hozir ${questionCount}/${h2Headings.length})`,
      });
    }
  }

  return issues;
}

export function checkArticleQuality(
  article: GeneratedArticle,
  options: { serviceHref: string; relatedPostHrefs?: readonly string[]; now?: Date },
): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const text = plainText(article);
  const lower = text.toLowerCase();
  const normalizedLower = normalizeApostrophes(lower);

  if (!article.title || article.title.length < 20 || article.title.length > 90) {
    issues.push({ code: 'TITLE_LENGTH', message: 'Sarlavha 20–90 belgi bo‘lishi kerak' });
  }
  if (!article.description || article.description.length < 70 || article.description.length > 200) {
    issues.push({ code: 'DESCRIPTION_LENGTH', message: 'Meta description 70–200 belgi bo‘lishi kerak' });
  }

  const match = text.match(BANNED_VERBS);
  if (match) issues.push({ code: 'BANNED_VERB', message: `Taqiqlangan fe'l: "${match[0]}"` });
  if (JAVON.test(text)) issues.push({ code: 'JAVON', message: '"javon" o‘rniga "polka" yoki "rasta"' });

  FABRICATED_CLIENTS.filter((name) => lower.includes(name.toLowerCase())).forEach((name) =>
    issues.push({ code: 'FAKE_CLIENT', message: `To'qima mijoz nomi: ${name}` }),
  );

  issues.push(...checkFacts(text, options.now ?? new Date()));

  findWrongDurations(durationUnits(article)).forEach((unit) =>
    issues.push({ code: 'WRONG_DURATION', message: `Muddat rasmiy ro'yxatga mos emas: "${unit.trim().slice(0, 160)}"` }),
  );
  const garbled = text.match(GARBLED);
  if (garbled) issues.push({ code: 'GARBLED', message: `Buzilgan so'z: "${garbled[0]}"` });
  const html = text.match(RAW_HTML);
  if (html) issues.push({ code: 'RAW_HTML', message: `Matnda HTML bor: "${html[0].slice(0, 60)}"` });

  const words = wordCount(article.content);
  if (words < MIN_WORDS) issues.push({ code: 'TOO_SHORT', message: `Matn ${words} so'z, kamida ${MIN_WORDS} kerak` });

  if (!Array.isArray(article.faq) || article.faq.filter((item) => item.question && item.answer).length < MIN_FAQ) {
    issues.push({ code: 'FAQ_MISSING', message: `Kamida ${MIN_FAQ} ta FAQ savol-javob kerak` });
  }

  const firstParagraph = article.content.trim().split(/\n\s*\n/)[0] ?? '';
  if (firstParagraph.startsWith('#') || wordCount(firstParagraph) < 25 || wordCount(firstParagraph) > 90) {
    issues.push({ code: 'ANSWER_FIRST', message: 'Matn 25–90 so‘zli to‘g‘ridan-to‘g‘ri javob paragrafi bilan boshlanishi kerak' });
  }

  issues.push(...checkAntiSlopStructure(article));

  if (!article.content.includes(`](${options.serviceHref})`)) {
    issues.push({ code: 'NO_SERVICE_LINK', message: `Xizmat sahifasiga ichki havola yo'q: ${options.serviceHref}` });
  }

  if (options.relatedPostHrefs?.length) {
    const hasRelated = options.relatedPostHrefs.some((href) => article.content.includes(`](${href})`));
    if (!hasRelated) {
      issues.push({
        code: 'NO_RELATED_POST_LINK',
        message: `Tegishli blog maqolasiga gap ichida ichki havola yo'q (masalan: ${options.relatedPostHrefs[0]})`,
      });
    }
  }

  const calques = CALQUE_PHRASES.filter((phrase) => normalizedLower.includes(phrase));
  if (calques.length > MAX_CALQUES) {
    issues.push({ code: 'CALQUE', message: `AI-slop / tarjima kalkasi ohangi: ${calques.join(', ')}` });
  }

  const letters = text.replace(/[^\p{L}]/gu, '');
  const cyrillic = text.replace(/[^Ѐ-ӿ]/g, '');
  if (cyrillic.length > 0) {
    issues.push({ code: 'NOT_LATIN', message: 'Matn o‘zbek lotin yozuvida bo‘lishi kerak (kirill aralashgan)' });
  }

  // Ingliz yoki boshqa lotin tilidagi matn "uz" bo'lib chiqmasin: o'zbekcha belgilar va so'zlar bo'lishi shart.
  const uzMarkers = (lower.match(/\b(?:va|uchun|bilan|qanday|nima|bo[‘’']lsa|kerak)\b|[og][‘’']/g) ?? []).length;
  if (letters.length && uzMarkers < wordCount(text) / 20) {
    issues.push({ code: 'NOT_UZBEK', message: 'Matn o‘zbek tilida emasdek ko‘rinadi' });
  }

  return issues;
}
