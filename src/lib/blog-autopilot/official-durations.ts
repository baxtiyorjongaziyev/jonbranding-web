// Rasmiy ish muddatlari — faqat narxlar sahifasi manbasidan (src/lib/sales-content).
// Prompt ham, sifat qo'riqchisi ham shu ro'yxatni o'qiydi, shuning uchun muddat bir joyda o'zgaradi.
import { getSalesContent, type ServiceId } from '@/lib/sales-content';

const content = getSalesContent('uz');
const services = content.serviceGroups.flatMap((group) => group.items);

function official(id: ServiceId): string {
  const duration = services.find((service) => service.id === id)?.duration;
  if (!duration) throw new Error(`Rasmiy muddat topilmadi: ${id}`);
  return duration;
}

const packageDurations = content.packages.map((item) => item.duration);

/** Prompt uchun: bitta qatorda bitta xizmat. */
export const DURATION_FACTS: readonly string[] = [
  `neyming — ${official('naming')}`,
  `logotip — ${official('logo')}`,
  `firma uslubi — ${official('visual-identity')}`,
  `brendbuk — ${official('brandbook')}`,
  `qadoq dizayni (1 mahsulot turi) — ${official('packaging')}, har qo'shimcha tur ${official('packaging-extra')}`,
  `patent tekshiruvi — ${official('trademark-search')}`,
  `tovar belgisini ro'yxatdan o'tkazish: oddiy — ${official('trademark-standard')}, tezkor — ${official('trademark-express')}`,
  ...content.packages.map((item) => `${item.name} paketi — ${item.duration}`),
];

type Span = { min: number; max: number; unit: 'kun' | 'oy' };

const NUMBER_WORDS: Record<string, number> = {
  bir: 1, ikki: 2, uch: 3, 'to\'rt': 4, besh: 5, olti: 6, yetti: 7, sakkiz: 8, 'to\'qqiz': 9, 'o\'n': 10, 'yigirma': 20, 'o\'ttiz': 30,
};
const NUMBER = `\\d+|${Object.keys(NUMBER_WORDS).join('|')}`;
const UNIT = '(?:ish\\s+)?(kun|hafta|oy)';
const DURATION = new RegExp(
  `(?<![\\w'.,])(${NUMBER})(?:\\s*(?:(?:ish\\s+)?(kun|hafta|oy))?(?:dan)?\\s*(?:[-–—]|\\s)\\s*(${NUMBER}))?\\s*(?:ta\\s+)?${UNIT}(?![a-z]*lik)`,
  'g',
);
const VAGUE = /bir\s+necha\s+(?:hafta|oy)/;

const normalize = (text: string) => text.toLowerCase().replace(/[‘’ʻʼ`]/g, "'");
const toNumber = (raw: string) => NUMBER_WORDS[raw] ?? Number(raw);

function spans(text: string): Span[] {
  return [...text.matchAll(DURATION)].map(([, first, firstUnit, second, unit]) => {
    const size = (value: number, of: string) => (of === 'hafta' ? value * 7 : value);
    const from = size(toNumber(first), firstUnit ?? unit);
    const to = second ? size(toNumber(second), unit) : from;
    return { min: from, max: to, unit: unit === 'oy' ? 'oy' : 'kun' };
  });
}

/** Davlat jarayonining xizmat sahifasida yozilgan bosqichlari (service-pages/patent.ts). */
const LEGAL_STEPS = '30 kun; 6-7 oy; 6 oy; 3 oy; 1 oy; 1-2 kun';

const patentOfficial = [official('trademark-search'), official('trademark-standard'), official('trademark-express'), LEGAL_STEPS];

/** Muddati narxlar sahifasida yo'q xizmatda (car wrap, POSM) aniq kun yozilmaydi. */
const SERVICES: ReadonlyArray<{ name: string; test: RegExp; allowed: Span[] }> = [
  { name: 'neyming', test: /neyming|nom(?:ni)? (?:tanlash|ishlab|topish)/, allowed: spans(normalize(official('naming'))) },
  { name: 'logotip', test: /logotip/, allowed: spans(normalize(official('logo'))) },
  { name: 'firma uslubi', test: /firma uslub|firmenniy|aydentika/, allowed: spans(normalize(official('visual-identity'))) },
  { name: 'brendbuk', test: /brendbuk|brandbook|guideline/, allowed: spans(normalize(official('brandbook'))) },
  { name: 'qadoq dizayni', test: /qadoq|etiketka/, allowed: spans(normalize(`${official('packaging')}; ${official('packaging-extra').replace('+', '')}`)) },
  { name: 'patent', test: /patent|tovar belgi|ro'yxatdan o't|guvohnoma/, allowed: spans(normalize(patentOfficial.join('; '))) },
  { name: 'car wrap', test: /car wrap|(?:mashina|avtomobil)\S*\s+(?:brend|dizayn)/, allowed: [] },
  { name: 'POSM', test: /posm|vobler|stoper/, allowed: [] },
];

const PACKAGE = /paket|birga buyurtma/;
const packageSpans = [
  ...spans(normalize(packageDurations.join('; '))),
  { min: Math.min(...spans(normalize(packageDurations.join('; '))).map((s) => s.min)), max: Math.max(...spans(normalize(packageDurations.join('; '))).map((s) => s.max)), unit: 'kun' as const },
];

const WORK_TIME = /muddat|tayyor\s+bo'l|tayyorlan(?:adi|ish)|(?:qancha|ko'p|necha)\s+(?:vaqt|kun)|vaqt(?:ni)?\s+(?:ol|ket|talab)|davom\s+et|tashkil\s+et|necha\s+kun/;
/** "Vobler qancha vaqt xizmat qiladi" — ish muddati emas, buyumning umri. */
const LIFETIME = /xizmat\s+qil/;

/**
 * Xizmat muddati haqidagi gap rasmiy muddatga mos kelmasa, o'sha gapni qaytaradi.
 * Qisqa birliklar: maqolada bitta gap, FAQ'da savol va javob birga.
 */
export function findWrongDurations(units: readonly string[]): string[] {
  return units.filter((raw) => {
    const unit = normalize(raw);
    const mentioned = SERVICES.filter((service) => service.test.test(unit));
    if (!mentioned.length || !WORK_TIME.test(unit) || LIFETIME.test(unit)) return false;
    if (VAGUE.test(unit)) return true;
    const allowed = [...mentioned.flatMap((service) => service.allowed), ...(PACKAGE.test(unit) ? packageSpans : [])];
    return spans(unit).some((span) => !allowed.some((ok) => ok.min === span.min && ok.max === span.max && ok.unit === span.unit));
  });
}
