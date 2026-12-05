// LinkedIn kunlik post avtomati (docs/LINKEDIN-AVTOMAT.md): mavzu tanlash, Gemini prompti,
// javobni o'qish va e'londan oldingi sifat qo'riqchisi.
import { clientsLabel, CLIENTS_COUNT, FOUNDED_YEAR, PROJECTS_COUNT, projectsLabel, yearsLabel, yearsOfExperience } from '@/lib/company-facts';
import { FABRICATED_CLIENTS } from '@/lib/fabricated-clients';
import { geminiGenerateContent } from '@/lib/integrations/gemini-api';

export const SITE = 'https://www.jonbranding.uz';
/** LinkedIn chegarasi 3000; ikki til + havola + xeshteglar uchun. */
export const MAX_CHARS = 2600;
export const MAX_BLOCK_CHARS = 1100;
export const MIN_CHARS = 250;

/** Sanity'dagi tasdiqlangan portfolio keysi — post faqat shu faktlarga tayanadi. */
export type CaseSource = {
  slug: string;
  title: string;
  client?: string;
  category?: string;
  industry?: string;
  city?: string;
  description?: string;
  results?: string;
};

export type PostSource =
  | { kind: 'case'; id: string; case: CaseSource }
  | { kind: 'facts'; id: string };

/** text — LinkedIn'ga chiqadigan to'liq matn; uz — Telegram ko'rigi uchun. */
export type LinkedInPost = { uz: string; ru: string; text: string };
export type PostIssue = { code: string; message: string };

/**
 * Kunma-kun: ishlatilmagan eng yangi keys; har 4-kun — agentlik haqida (faktlar) post.
 * Keyslar tugasa ham eng uzoq ishlatilmagan keys qaytadi — avtomat to'xtamaydi.
 */
export function pickSource(cases: CaseSource[], usedIds: string[], now = new Date()): PostSource {
  const day = Math.floor(now.getTime() / 86_400_000);
  if (day % 4 === 0 || !cases.length) return { kind: 'facts', id: `facts-${day % 7}` };
  cases = cases.filter(isUsableCase);
  if (!cases.length) return { kind: 'facts', id: `facts-${day % 7}` };
  const used = new Set(usedIds);
  const fresh = cases.find((c) => !used.has(`case-${c.slug}`));
  if (fresh) return { kind: 'case', id: `case-${fresh.slug}`, case: fresh };
  // Hammasi ishlatilgan: ro'yxatda eng oxirida ishlatilganini qaytaramiz (usedIds yangidan eskiga).
  const order = new Map(usedIds.map((id, i) => [id, i]));
  const oldest = [...cases].sort((a, b) => (order.get(`case-${b.slug}`) ?? 0) - (order.get(`case-${a.slug}`) ?? 0))[0];
  return { kind: 'case', id: `case-${oldest.slug}`, case: oldest };
}

/** Telegram bot xabari kabi buzuq sarlavhali keyslar postga manba bo'lmaydi. */
export function isUsableCase(c: CaseSource): boolean {
  return /^[\p{L}\d]/u.test(c.title ?? '') && !/joylandi|portfolio keysi/i.test(`${c.title} ${c.description ?? ''}`);
}

const FACT_ANGLES = [
  'Brend nomini tanlashda biznes egalari qiladigan 3 ta xato',
  'Logotip va brend tizimi farqi: nega faqat logo yetmaydi',
  'Qadoq dizayni polkada qanday sotadi',
  'Tovar belgisini ro‘yxatdan o‘tkazish nega birinchi qadam',
  'Brendbuk kompaniya ichida qanday ishlaydi',
  'Rebrending qachon kerak va qachon kerak emas',
  'Markaziy Osiyo bozori uchun brend: ikki tilda nom va shrift',
];

export function sourceLink(source: PostSource): string {
  return source.kind === 'case' ? `${SITE}/portfolio/${source.case.slug}` : SITE;
}

export function buildPrompt(source: PostSource, previousIssues: PostIssue[] = [], now = new Date()): string {
  const retry = previousIssues.length
    ? `\nOLDINGI VARIANT RAD ETILDI. Tuzating:\n${previousIssues.map((i) => `- ${i.message}`).join('\n')}\n`
    : '';
  const subject =
    source.kind === 'case'
      ? `Mavzu: portfolio keysi. FAQAT shu faktlarga tayaning, hech narsa qo'shmang:
- Loyiha: ${source.case.title}
- Mijoz: ${source.case.client ?? source.case.title}
- Ish turi: ${source.case.category ?? '—'}; soha: ${source.case.industry ?? '—'}; shahar: ${source.case.city ?? '—'}
- Tavsif: ${source.case.description ?? '—'}
- Natija (agar bo'lsa): ${source.case.results ?? '—'}`
      : `Mavzu: foydali maslahat — "${FACT_ANGLES[Number(source.id.split('-')[1]) % FACT_ANGLES.length]}". Mijoz nomi tilga olinmaydi.`;
  return `Siz Jon.Branding (Toshkent) brending agentligining kopirayterisiz. Kompaniyaning LinkedIn sahifasi uchun BITTA post yozing, ikki tilda.
${subject}

QOIDALAR:
1. "uz" — o'zbek tilida, LOTIN yozuvida, tabiiy ohangda (tarjimadek emas). "ru" — o'sha fikr rus tilida.
2. Har biri 350–1000 belgi. Birinchi qator — diqqatni tortadigan fikr. Butun postda ko'pi bilan 2 emoji.
3. Mijoz, raqam, foiz, sharh, mukofot, natijani O'YLAB TOPMANG. Faqat yuqoridagi faktlar.
4. Agentlik haqida faqat: ${FOUNDED_YEAR}-yildan beri, ${yearsLabel(now)} yil tajriba, ${clientsLabel} mijoz, ${projectsLabel} loyiha.
5. "yaratamiz", "yaratib beramiz", "yaratdik" so'zlarini ishlatmang — qilamiz, ishlab chiqamiz, chizamiz.
6. Havola va xeshteglarni matn ichiga yozmang — ular alohida qo'shiladi.
7. "hashtags": 3–5 ta xeshteg (masalan #brending #брендинг #branding).
Javobni FAQAT JSON ko'rinishida qaytaring: {"uz": "...", "ru": "...", "hashtags": ["#..."]}${retry}`;
}

/** LinkedIn matni: o'zbekcha blok, rus bloki, havola, xeshteglar. */
export function assemblePost(uz: string, ru: string, hashtags: string[], link: string): LinkedInPost {
  const tags = hashtags.map((t) => `#${String(t).replace(/^#+/, '').replace(/\s+/g, '')}`).filter((t) => t.length > 1).slice(0, 5);
  return { uz, ru, text: [uz, '— — —', ru, link, tags.join(' ')].filter(Boolean).join('\n\n') };
}

export function parsePost(reply: string, link: string): LinkedInPost {
  const json = reply.match(/\{[\s\S]*\}/)?.[0];
  if (!json) throw new Error('Gemini javobi JSON emas');
  const data = JSON.parse(json) as { uz?: unknown; ru?: unknown; hashtags?: unknown };
  const tags = Array.isArray(data.hashtags) ? data.hashtags.map(String) : [];
  return assemblePost(String(data.uz ?? '').trim(), String(data.ru ?? '').trim(), tags, link);
}

export async function generatePost(source: PostSource, previousIssues: PostIssue[] = []): Promise<LinkedInPost> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error('GEMINI_API_KEY sozlanmagan');
  const data = await geminiGenerateContent(
    {
      contents: [{ parts: [{ text: buildPrompt(source, previousIssues) }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 3_000, responseMimeType: 'application/json' },
    },
    { apiKey, preferredModel: process.env.BLOG_GEMINI_MODEL?.trim() || undefined, timeoutMs: 60_000 },
  );
  return parsePost(data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '', sourceLink(source));
}

const BANNED_VERB = /yarat(?:amiz|ib\s+beramiz|ib\s+berdik|dik)/i;
const PERCENT = /\d+(?:[.,]\d+)?\s?(?:%|процент|foiz)/i;
const CYRILLIC = /[а-яё]/i;

/** Bitta muammo bo'lsa ham post chiqmaydi: qoralama + Telegram. */
export function checkPost(post: LinkedInPost, source: PostSource, now = new Date()): PostIssue[] {
  const issues: PostIssue[] = [];
  const text = post.text;
  for (const [lang, block] of [['uz', post.uz], ['ru', post.ru]] as const) {
    if (block.length < MIN_CHARS || block.length > MAX_BLOCK_CHARS) {
      issues.push({ code: 'LENGTH', message: `${lang} qismi ${block.length} belgi (${MIN_CHARS}–${MAX_BLOCK_CHARS} kerak)` });
    }
  }
  if (text.length > MAX_CHARS) issues.push({ code: 'LENGTH', message: `Post ${text.length} belgi (ko'pi bilan ${MAX_CHARS})` });
  if (CYRILLIC.test(post.uz)) issues.push({ code: 'NOT_LATIN', message: "O'zbekcha qismda kirill harflari bor" });
  if (!/[а-яё]{3,}/i.test(post.ru)) issues.push({ code: 'NOT_RUSSIAN', message: 'Rus qismi rus tilida emas' });
  if (BANNED_VERB.test(text)) issues.push({ code: 'BANNED_VERB', message: '"yaratamiz" va shakllari taqiqlangan' });
  for (const name of FABRICATED_CLIENTS) {
    if (text.toLowerCase().includes(name.toLowerCase())) issues.push({ code: 'FAKE_CLIENT', message: `To'qima mijoz: ${name}` });
  }
  const results = source.kind === 'case' ? source.case.results ?? '' : '';
  if (PERCENT.test(text) && !PERCENT.test(results)) issues.push({ code: 'INVENTED_STAT', message: 'Foiz keys natijasida yo‘q' });
  const allowed = new Set([CLIENTS_COUNT, PROJECTS_COUNT, yearsOfExperience(now), FOUNDED_YEAR]);
  for (const m of text.matchAll(/(\d[\d\s]{0,6})\s?\+?\s?(?:dan ortiq |ta |более |свыше )?(клиент|проект|лет|год|mijoz|loyiha|yil)/gi)) {
    const value = Number(m[1].replace(/\s/g, ''));
    if (!allowed.has(value) && !results.includes(String(value))) {
      issues.push({ code: 'UNVERIFIED_NUMBER', message: `Tasdiqlanmagan raqam: "${m[0].trim()}"` });
    }
  }
  const link = sourceLink(source);
  if (!text.includes(link)) issues.push({ code: 'NO_LINK', message: `Havola yo'q: ${link}` });
  if (!/#\S+/.test(text)) issues.push({ code: 'NO_HASHTAG', message: 'Xeshteg yo‘q' });
  return issues;
}
