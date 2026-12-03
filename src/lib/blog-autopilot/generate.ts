// Gemini orqali bitta chuqur o'zbekcha maqola yozish.
import { clientsLabel, FOUNDED_YEAR, projectsLabel, yearsLabel } from '@/lib/company-facts';
import { MIN_FAQ, MIN_WORDS, type GeneratedArticle, type QualityIssue } from './quality';
import type { BlogTopic } from './topics';

export function buildPrompt(topic: BlogTopic, previousIssues: QualityIssue[] = [], now = new Date()): string {
  const retry = previousIssues.length
    ? `\nOLDINGI VARIANT RAD ETILDI. Quyidagilarni albatta tuzating:\n${previousIssues.map((i) => `- ${i.message}`).join('\n')}\n`
    : '';
  return `Siz Jon.Branding (Toshkent) brending agentligining tajribali o'zbek kopirayterisiz.
Mavzu: "${topic.title}"
Xizmat: ${topic.serviceName}. Asosiy qidiruv iboralari: ${topic.keywords.join(', ')}.

Faqat o'zbek tilida, LOTIN yozuvida, tabiiy reklama ohangida yozing — ruschadan tarjima qilingandek emas.
Kitobxon — Toshkentdagi biznes egasi. Uni "siz" deb chaqiring, qisqa va aniq gaplar bilan.

QAT'IY QOIDALAR:
1. "yaratamiz", "yaratib beramiz", "yaratdik" so'zlarini ishlatmang. O'rniga: qilamiz, ishlab chiqamiz, chizamiz, tayyorlaymiz.
2. "javon" so'zini ishlatmang — "polka" yoki "rasta" deng.
3. Mijoz nomlari, keys natijalari, foizlar, statistika, sitatalar, mukofotlar va tashqi manbalarni O'YLAB TOPMANG.
4. Agentlik haqida faqat shu raqamlar mumkin: ${FOUNDED_YEAR}-yildan beri, ${yearsLabel(now)} yil tajriba, ${clientsLabel} mijoz, ${projectsLabel} loyiha. Boshqa raqam yozmang.
5. Narx so'ralsa aniq summa yozmang — "narxlar sahifasida" deb [narxlar](/narxlar) havolasini bering.
6. Matnda albatta [${topic.serviceName}](${topic.serviceHref}) ko'rinishidagi ichki havola bo'lsin (1–2 marta, tabiiy joyda).
7. Kalit iboralarni zo'rlab tiqmang. "Bugungi kunda", "muhim rol o'ynaydi", "shuni ta'kidlash joizki", "zamonaviy dunyoda" kabi shablon iboralardan qoching.

TUZILMA (content maydoni, Markdown):
- Birinchi paragraf: savolga 40–70 so'zli to'g'ridan-to'g'ri javob (sarlavhasiz).
- Keyin savol ko'rinishidagi 5–7 ta ## bo'lim, ichida amaliy mezonlar, raqamlangan qadamlar yoki ro'yxatlar.
- Oxirida qisqa xulosa va Jon.Branding bilan keyingi qadam.
- Kamida ${MIN_WORDS + 200} so'z. H1 (#) yozmang.

Javobni FAQAT shu JSON ko'rinishida qaytaring:
{
  "title": "40–70 belgili sarlavha, asosiy ibora boshida",
  "description": "120–170 belgili meta description: savolga mustaqil javob",
  "content": "Markdown matn",
  "faq": [{"question": "...?", "answer": "2–3 gapli javob"}],
  "keywords": ["3–6 ta aniq mavzu"]
}
FAQ kamida ${MIN_FAQ + 1} ta savoldan iborat bo'lsin va matnni so'zma-so'z takrorlamasin.${retry}`;
}

export function parseArticle(reply: string): GeneratedArticle {
  const json = reply.match(/\{[\s\S]*\}/)?.[0];
  if (!json) throw new Error('Gemini javobi JSON emas');
  const data = JSON.parse(json) as Partial<GeneratedArticle>;
  return {
    title: String(data.title ?? '').trim(),
    description: String(data.description ?? '').trim(),
    content: String(data.content ?? '').trim(),
    faq: Array.isArray(data.faq)
      ? data.faq
          .map((item) => ({ question: String(item?.question ?? '').trim(), answer: String(item?.answer ?? '').trim() }))
          .filter((item) => item.question && item.answer)
          .slice(0, 8)
      : [],
    keywords: Array.isArray(data.keywords) ? data.keywords.map(String).slice(0, 8) : [],
  };
}

// Google modellarni ogohlantirishsiz yopadi (gemini-2.5-flash: 404), shuning uchun bittasiga tayanmaymiz.
const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'];

export async function generateArticle(topic: BlogTopic, previousIssues: QualityIssue[] = []): Promise<GeneratedArticle> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error('GEMINI_API_KEY sozlanmagan');
  const models = [...new Set([process.env.BLOG_GEMINI_MODEL?.trim(), ...GEMINI_MODELS].filter((m): m is string => !!m))];
  const body = JSON.stringify({
    contents: [{ parts: [{ text: buildPrompt(topic, previousIssues) }] }],
    generationConfig: { temperature: 0.6, maxOutputTokens: 12_000, responseMimeType: 'application/json' },
  });
  let response: Response | undefined;
  const failures: string[] = [];
  for (const model of models) {
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body,
      signal: AbortSignal.timeout(180_000),
    });
    if (response.ok) break;
    failures.push(`${model}: ${response.status}`);
    // 404 — model yopilgan, 429 — kvota, 5xx — band: keyingi model. Boshqa xato modelga bog'liq emas.
    if (response.status !== 404 && response.status !== 429 && response.status < 500) break;
  }
  if (!response?.ok) throw new Error(`Gemini API ${failures.join(', ')}`);
  const data = (await response.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  return parseArticle(data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? '');
}
