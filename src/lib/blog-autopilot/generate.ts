// Gemini orqali bitta chuqur o'zbekcha maqola yozish.
import { clientsLabel, FOUNDED_YEAR, projectsLabel, yearsLabel } from '@/lib/company-facts';
import { geminiGenerateContent } from '@/lib/integrations/gemini-api';
import { parseLlmJson } from '@/lib/llm-json';
import { DURATION_FACTS } from './official-durations';
import { MIN_FAQ, MIN_WORDS, type GeneratedArticle, type QualityIssue } from './quality';
import type { BlogTopic } from './topics';

export type RelatedBlogLink = {
  title: string;
  slug: string;
};

export function buildPrompt(
  topic: BlogTopic,
  previousIssues: QualityIssue[] = [],
  now = new Date(),
  relatedPosts: readonly RelatedBlogLink[] = [],
): string {
  const retry = previousIssues.length
    ? `\nOLDINGI VARIANT RAD ETILDI. Quyidagilarni albatta tuzating:\n${previousIssues.map((i) => `- ${i.message}`).join('\n')}\n`
    : '';
  const relatedBlock = relatedPosts.length
    ? `\nMAVJUD TEGISHLI MAQOLALAR (gap ichida tabiiy ravishda 1–2 tasiga ichki havola bering, alohida ro'yxat qilmang):\n${relatedPosts
        .slice(0, 4)
        .map((post) => `- "${post.title}" → /blog/${post.slug}`)
        .join('\n')}\n`
    : '';
  return `Siz Jon.Branding (Toshkent) brending agentligining tajribali o'zbek kopirayterisiz.
Mavzu: "${topic.title}"
Xizmat: ${topic.serviceName}. Asosiy qidiruv iboralari: ${topic.keywords.join(', ')}.

Faqat o'zbek tilida, LOTIN yozuvida, tadbirkorga qahva ustida tushuntirgandek aniq, jonli ohangda yozing — ruschadan tarjima qilingandek yoki AI yozgandek emas.
Kitobxon — Toshkentdagi biznes egasi. Uni "siz" deb chaqiring, qisqa va amaliy gaplar bilan.

7 QADAMLI ANTI-SLOP SEO STANDARTI:
1. QIDIRUVGA MOS SARLAVHA: 40–70 belgi, asosiy qidiruv so'rovi boshida. "Sirlarini ochish", "Mukammal qo'llanma", "Muvaffaqiyat poydevori" kabi shablon sarlavhalar taqiqlanadi.
2. JAVOB-BIRINCHI KIRISH: birinchi paragraf (sarlavhasiz, 35–70 so'z, 2–3 gap) savolga darhol aniq javob bersin. "Bugungi kunda...", "Zamonaviy dunyoda...", "Tez o'zgarayotgan bozorda...", "Hech kimga sir emaski..." kabi suvli kirishlar qat'iyan taqiqlanadi.
3. MATN DEVORINI BUZISH:
   - Har bir oddiy paragraf ko'pi bilan 2–3 gap (65 so'zgacha). Uzun matn devori yozmang.
   - Bosqichlar uchun raqamlangan ro'yxat (1., 2., 3.) va mezonlar uchun belgili ro'yxat (- ) ishlating.
   - Kamida 1 ta Markdown taqqoslash jadvali (| Variant | Kimga mos | Asosiy farq |) qo'shing.
   - Kamida 2 ta ajratilgan amaliy blok qo'shing:
     > [!TIP] (qisqa amaliy maslahat)
     > [!EXAMPLE] (O'zbekiston/Toshkent bozoriga xos real amaliy misol — mijoz nomini to'qimasdan, soha misolida)
     > [!TAKEAWAY] (asosiy xulosa)
     > [!CHECKLIST] (qisqa tekshiruv ro'yxati)
4. SAVOL KO'RINISHIDAGI H2 SARLAVHALAR: 5–7 ta ## bo'lim yozing, aksariyati tadbirkor Google'ga yozadigan haqiqiy savol (? bilan tugaydigan) bo'lsin. "## Kirish", "## Xulosa", "## Ahamiyati", "## Asosiy jihatlar" kabi AI sarlavhalari taqiqlanadi.
5. REAL TAJRIBA VA ANIQ POZITSIYA: umumiy gap o'rniga "qaysi holatda qaysi yechim to'g'ri" degan aniq amaliy fikr bering (masalan: kichik do'kon va katta ishlab chiqaruvchi o'rtasidagi tanlov farqi).
6. AI-SLOP SO'ZLARINI O'CHIRISH (0 ta): "bugungi kunda", "zamonaviy dunyoda", "muhim rol o'ynaydi", "shuni ta'kidlash joizki", "o'z navbatida", "xulosa qilib aytganda", "chuqur o'rganamiz", "hal qiluvchi ahamiyatga ega", "yangi bosqichga olib chiqadi", "ajralmas qismi hisoblanadi", "samarali vosita hisoblanadi" kabi iboralarni umuman ishlatmang.
7. ICHKI HAVOLALAR VA BITTA ANIQ KEYINGI QADAM: matn ichida [${topic.serviceName}](${topic.serviceHref}) havolasini (1–2 marta) va mavjud tegishli maqolalar berilgan bo'lsa ularning 1–2 tasiga gap ichida tabiiy havola bering. Oxirida Jon.Branding bilan bitta aniq keyingi qadam yozing.

QAT'IY FAKTLAR VA TIL QOIDALARI:
1. "yaratamiz", "yaratib beramiz", "yaratdik" so'zlarini ishlatmang. O'rniga: qilamiz, ishlab chiqamiz, chizamiz, tayyorlaymiz.
2. "javon" so'zini ishlatmang — "polka" yoki "rasta" deng.
3. Mijoz nomlari, keys natijalari, foizlar, statistika, sitatalar, mukofotlar va tashqi manbalarni O'YLAB TOPMANG.
4. Agentlik haqida faqat shu raqamlar mumkin: ${FOUNDED_YEAR}-yildan beri, ${yearsLabel(now)} yil tajriba, ${clientsLabel} mijoz, ${projectsLabel} loyiha. Boshqa raqam yozmang.
5. Narx so'ralsa aniq summa yozmang — "narxlar sahifasida" deb [narxlar](/narxlar) havolasini bering.
6. Ish muddati faqat shu ro'yxatdan, so'zma-so'z: ${DURATION_FACTS.join('; ')}. Boshqa kun, hafta, oy yoki "bir necha hafta" yozmang. Ro'yxatda yo'q xizmatda (car wrap, POSM, targeting) "muddat ish boshida kelishiladi" deng.
7. Natija, sotuv yoki patent chiqishini KAFOLATLAMANG. "3 soniyada qaror qiladi" kabi manbasiz raqam o'rniga "bir necha soniyada" deng.
8. Qonun, jarima va texnik me'yor haqida aniq bilmasangiz, qat'iy da'vo yozmang — vakolatli idoradan aniqlashtirishni maslahat bering.
9. HTML teg ishlatmang. Kamida ${MIN_WORDS + 200} so'z. H1 (#) yozmang. Apostrofli so'zlarni (bo'lishi, ko'chib, o'lcham) tekshiring.${relatedBlock}

Javobni FAQAT shu JSON ko'rinishida qaytaring:
{
  "title": "40–70 belgili qidiruvga mos sarlavha, asosiy ibora boshida",
  "description": "120–170 belgili meta description: savolga mustaqil javob",
  "content": "Markdown matn",
  "faq": [{"question": "...?", "answer": "2–3 gapli javob"}],
  "keywords": ["3–6 ta aniq mavzu"]
}
FAQ kamida ${MIN_FAQ + 1} ta savoldan iborat bo'lsin va matnni so'zma-so'z takrorlamasin.${retry}`;
}

export function parseArticle(reply: string): GeneratedArticle {
  const data = parseLlmJson<Partial<GeneratedArticle>>(reply);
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

export async function generateArticle(
  topic: BlogTopic,
  previousIssues: QualityIssue[] = [],
  relatedPosts: readonly RelatedBlogLink[] = [],
): Promise<GeneratedArticle> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error('GEMINI_API_KEY sozlanmagan');
  const data = await geminiGenerateContent(
    {
      contents: [{ parts: [{ text: buildPrompt(topic, previousIssues, new Date(), relatedPosts) }] }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 12_000, responseMimeType: 'application/json' },
    },
    { apiKey, preferredModel: process.env.BLOG_GEMINI_MODEL?.trim() || undefined, timeoutMs: 180_000 },
  );
  return parseArticle(data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? '');
}
