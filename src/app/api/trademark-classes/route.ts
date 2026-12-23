import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import items from '@/data/txxt-items.json';
import {
  buildCandidatesPrompt,
  buildRolesPrompt,
  parseCandidates,
  relatedCandidates,
  searchItems,
  validateRecommendation,
  type TxxtItem,
  type TxxtItems,
  type TxxtLang,
} from '@/lib/txxt/recommend';
import { txxtLlm } from '@/lib/txxt/llm';
import { localRecommendation } from '@/lib/txxt/local';

const LANGS: TxxtLang[] = ['uz', 'ru', 'en', 'zh'];

const schema = z.object({
  industry: z.string().trim().min(3).max(300),
  // Noma'lum til so'rovni yiqitmasin (avval o'zbekcha sahifa 'xizmatlar' yuborib 400 olardi).
  lang: z.string().max(10).optional(),
});

/** Mijoz faoliyati bo'yicha TXXT sinflarini asosiy / yordamchi / qo'shimcha qilib tavsiya qiladi. */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!(await rateLimit(`trademark-classes:${ip}`, 5, 60_000))) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  const { industry } = parsed.data;
  const lang = LANGS.find((code) => code === parsed.data.lang) ?? 'uz';

  try {
    const candidates = parseCandidates(await txxtLlm(buildCandidatesPrompt(industry)));
    if (!candidates.classes.length) return NextResponse.json({ classes: [] });
    const numbers = [...candidates.classes, ...relatedCandidates(candidates.classes)].slice(0, 10);
    const keywords = [...candidates.keywords, industry];
    const offered: Record<number, TxxtItem[]> = {};
    for (const n of numbers) offered[n] = searchItems((items as unknown as TxxtItems)[String(n)] ?? [], keywords);
    const classes = validateRecommendation(await txxtLlm(buildRolesPrompt(industry, offered, lang)), offered, lang, candidates.classes);
    return NextResponse.json({ classes });
  } catch (error) {
    // Model ishlamasa (Oisha endpoint yo'q, Gemini kaliti yo'q yoki limit) — ro'yxat bo'yicha zaxira tavsiya.
    const classes = localRecommendation(industry, items as unknown as TxxtItems, lang).filter((entry) => entry.role === 'asosiy');
    logger.error('TXXT tavsiyasi: model ishlamadi', {
      reason: error instanceof Error ? error.message : String(error),
      fallback: classes.length ? 'local' : 'none',
    });
    if (classes.length) return NextResponse.json({ classes, source: 'local' });
    return NextResponse.json({ error: 'Unavailable' }, { status: 503 });
  }
}
