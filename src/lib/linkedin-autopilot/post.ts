// LinkedIn kunlik post avtomati (docs/LINKEDIN-AVTOMAT.md): mavzu tanlash, Gemini prompti,
// javobni o'qish va e'londan oldingi sifat qo'riqchisi.
import { clientsLabel, CLIENTS_COUNT, FOUNDED_YEAR, PROJECTS_COUNT, projectsLabel, yearsLabel, yearsOfExperience } from '@/lib/company-facts';
import { FABRICATED_CLIENTS } from '@/lib/fabricated-clients';
import { geminiGenerateContent } from '@/lib/integrations/gemini-api';

export const SITE = 'https://www.jonbranding.uz';
export const MAX_CHARS = 1300;
export const MIN_CHARS = 300;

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

export type LinkedInPost = { text: string };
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
- Natija (agar bo'lsa): ${source.case.results ?? '—'}
Havola: ${SITE}/portfolio/${source.case.slug}`
      : `Mavzu: foydali maslahat — "${FACT_ANGLES[Number(source.id.split('-')[1]) % FACT_ANGLES.length]}". Mijoz nomi tilga olinmaydi.
Havola: ${SITE}/ru`;
  return `Вы — копирайтер брендингового агентства Jon.Branding (Ташкент). Напишите ОДИН пост для LinkedIn-страницы компании.
${subject}

ПРАВИЛА:
1. Язык — русский. В конце можно одну короткую строку на узбекском (латиница).
2. 500–1100 символов. Первая строка — цепляющая мысль без эмодзи-спама (максимум 2 эмодзи на весь пост).
3. Не выдумывайте клиентов, цифры, проценты, отзывы, награды и результаты. Только факты выше.
4. Об агентстве допустимы только: с ${FOUNDED_YEAR} года, ${yearsLabel(now)} лет опыта, ${clientsLabel} клиентов, ${projectsLabel} проектов.
5. Не используйте узбекское слово "yaratamiz" и его формы.
6. Последняя строка перед хэштегами — ссылка из поля «Havola» как есть.
7. 3–5 хэштегов в самом конце (#брендинг #branding и т.п.).
Верните ТОЛЬКО JSON: {"text": "текст поста"}${retry}`;
}

export function parsePost(reply: string): LinkedInPost {
  const json = reply.match(/\{[\s\S]*\}/)?.[0];
  if (!json) throw new Error('Gemini javobi JSON emas');
  const data = JSON.parse(json) as { text?: unknown };
  return { text: String(data.text ?? '').trim() };
}

export async function generatePost(source: PostSource, previousIssues: PostIssue[] = []): Promise<LinkedInPost> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error('GEMINI_API_KEY sozlanmagan');
  const data = await geminiGenerateContent(
    {
      contents: [{ parts: [{ text: buildPrompt(source, previousIssues) }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 2_000, responseMimeType: 'application/json' },
    },
    { apiKey, preferredModel: process.env.BLOG_GEMINI_MODEL?.trim() || undefined, timeoutMs: 60_000 },
  );
  return parsePost(data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '');
}

const BANNED_VERB = /yarat(?:amiz|ib\s+beramiz|ib\s+berdik|dik)/i;
const PERCENT = /\d+(?:[.,]\d+)?\s?(?:%|процент|foiz)/i;

/** Bitta muammo bo'lsa ham post chiqmaydi: qoralama + Telegram. */
export function checkPost(post: LinkedInPost, source: PostSource, now = new Date()): PostIssue[] {
  const issues: PostIssue[] = [];
  const text = post.text;
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    issues.push({ code: 'LENGTH', message: `Uzunlik ${text.length} belgi (${MIN_CHARS}–${MAX_CHARS} kerak)` });
  }
  if (BANNED_VERB.test(text)) issues.push({ code: 'BANNED_VERB', message: '"yaratamiz" va shakllari taqiqlangan' });
  for (const name of FABRICATED_CLIENTS) {
    if (text.toLowerCase().includes(name.toLowerCase())) issues.push({ code: 'FAKE_CLIENT', message: `To'qima mijoz: ${name}` });
  }
  const results = source.kind === 'case' ? source.case.results ?? '' : '';
  if (PERCENT.test(text) && !PERCENT.test(results)) issues.push({ code: 'INVENTED_STAT', message: 'Foiz keys natijasida yo‘q' });
  const allowed = new Set([CLIENTS_COUNT, PROJECTS_COUNT, yearsOfExperience(now), FOUNDED_YEAR]);
  for (const m of text.matchAll(/(\d[\d\s]{0,6})\s?\+?\s?(клиент|проект|лет|год|mijoz|loyiha|yil)/gi)) {
    const value = Number(m[1].replace(/\s/g, ''));
    if (!allowed.has(value) && !results.includes(String(value))) {
      issues.push({ code: 'UNVERIFIED_NUMBER', message: `Tasdiqlanmagan raqam: "${m[0].trim()}"` });
    }
  }
  const link = source.kind === 'case' ? `${SITE}/portfolio/${source.case.slug}` : SITE;
  if (!text.includes(link)) issues.push({ code: 'NO_LINK', message: `Havola yo'q: ${link}` });
  if (!/#\S+/.test(text)) issues.push({ code: 'NO_HASHTAG', message: 'Xeshteg yo‘q' });
  if (!/[а-яё]{3,}/i.test(text)) issues.push({ code: 'NOT_RUSSIAN', message: 'Post rus tilida emas' });
  return issues;
}
