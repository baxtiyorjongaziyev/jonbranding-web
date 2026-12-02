import axios from 'axios';

/**
 * LinkedIn (inglizcha) va blog (o'zbekcha) qoralamalari.
 * Avtomatik joylanmaydi — egasiga Telegram orqali tasdiq uchun yuboriladi.
 * Qoida: faqat post matnidagi faktlar; mijoz nomi/raqam o'ylab topilmaydi;
 * "yaratamiz" so'zi ishlatilmaydi.
 */

const REPLACEMENTS: Record<string, string> = {
  yaratamiz: 'ishlab chiqamiz',
  yaratdik: 'ishlab chiqdik',
  yaratildi: 'ishlab chiqildi',
  yaratish: 'ishlab chiqish',
};

export function scrubBanned(text: string): string {
  return text.replace(/yarat(amiz|dik|ildi|ish)/gi, (w) => REPLACEMENTS[w.toLowerCase()] ?? 'ishlab chiq');
}

/** Telegram CTA/kontakt qatorlarini olib tashlaydi — LinkedIn'ga kerak emas. */
export function stripContacts(text: string): string {
  return text
    .split('\n')
    .filter((l) => !/@\w|\+998|jonbranding\.uz|deb yozing|murojaat qiling|bog'?['’]?laning|^#/i.test(l))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const LINKEDIN_PROMPT = (post: string, url: string) => `You write LinkedIn posts for Jon Branding Agency (branding agency, Tashkent, Uzbekistan).
Rewrite the Uzbek Telegram case post below as an English LinkedIn company-page post.
Rules:
- Use ONLY facts stated in the post. Do not invent clients, numbers, results or quotes.
- Keep brand names exactly as written.
- 90-160 words. Hook line, the problem, what we did (short list), the outcome, one question to the reader.
- No emojis except at most one. 3-5 hashtags at the end. End with the case link: ${url}
- Output only the post text.

POST:
"""
${post}
"""`;

export async function linkedInDraft(postText: string, caseUrl: string): Promise<string> {
  const clean = stripContacts(postText);
  const key = process.env.GEMINI_API_KEY;
  if (key) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';
      const res = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
        { contents: [{ parts: [{ text: LINKEDIN_PROMPT(clean, caseUrl) }] }] },
        { timeout: 60000 }
      );
      const out: string | undefined = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (out && out.trim()) return out.trim();
    } catch (err) {
      console.warn('[drafts] Gemini LinkedIn draft failed, using template:', (err as Error).message);
    }
  }
  // Kalitsiz zaxira: tarjima qilinmagan, egasi tahrirlashi uchun xom shablon.
  return `[DRAFT — translate/edit before posting]\n\nNew case from Jon Branding Agency.\n\n${clean}\n\n${caseUrl}\n\n#branding #brandidentity #Uzbekistan`;
}

/** Blog maqolasiga qo'shish uchun 2-3 jumlali o'zbekcha misol bloki. */
export function blogSnippet(title: string, postText: string, caseUrl: string): string {
  const firstPara =
    stripContacts(postText)
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .find((p) => p.length > 60) ?? '';
  return scrubBanned(`> **Amaliyotdan misol — ${title}.** ${firstPara.slice(0, 320)} [Keysni ko‘rish →](${caseUrl})`);
}

/** Kategoriya bo'yicha mos blog maqolasi (src/posts/uz). */
export function suggestBlogPost(category: string): string {
  const map: Record<string, string> = {
    packaging: 'packaging-dizayni-sirlari.md',
    naming: 'naming-jarayoni.md',
    'logo-design': 'kichik-biznes-uchun-logo-xatolari.md',
    brandbook: 'brendbuk-nima.md',
    'corporate-style': 'brend-identifikatsiyasi-nima.md',
    'brand-strategy': 'brend-strategiyasi-muvaffaqiyat-poydevori.md',
  };
  return map[category] ?? 'brending-nima-va-u-biznesga-qanday-yordam-beradi.md';
}
