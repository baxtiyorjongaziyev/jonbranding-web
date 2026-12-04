import axios from 'axios';

/**
 * Gemini chaqiruvi: model yopilsa (404), kvota tugasa (429) yoki band bo'lsa (5xx) keyingi modelga o'tadi.
 * Saytdagi juftligi: src/lib/integrations/gemini-api.ts (bu servis alohida deploy qilinadi, import qila olmaydi).
 * Model holati: https://ai.google.dev/gemini-api/docs/deprecations (2026-12-04 da tekshirilgan).
 */
export const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'];

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Javob matnini qaytaradi. `rounds` — butun ro'yxat necha marta aylaniladi (vaqtinchalik xatolar uchun). */
export async function callGemini(
  body: object,
  { timeout, rounds = 3, wait = sleep }: { timeout: number; rounds?: number; wait?: (ms: number) => Promise<void> },
): Promise<string> {
  const models = [...new Set([process.env.GEMINI_MODEL?.trim(), ...GEMINI_MODELS].filter((m): m is string => !!m))];
  for (let round = 1; ; round++) {
    const failures: string[] = [];
    let rateLimited = false;
    let temporary = false;
    for (const model of models) {
      try {
        const res = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          body,
          { timeout, maxRedirects: 0, headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY ?? '' } },
        );
        return res.data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
      } catch (err: any) {
        const status: number | undefined = err.response?.status;
        // Tarmoq xatosi yoki 400/401/403 modelga bog'liq emas.
        if (!status || (status !== 404 && status !== 429 && status < 500)) throw err;
        failures.push(`${model}: ${status}`);
        rateLimited ||= status === 429;
        temporary ||= status !== 404;
      }
    }
    const message = `Gemini API ${failures.join(', ')}`;
    if (!temporary || round >= rounds) throw new Error(message);
    const ms = rateLimited ? 21_000 : 2000 * 2 ** (round - 1);
    console.warn(`[gemini] ${message}; ${ms / 1000}s kutilmoqda (${round}/${rounds})`);
    await wait(ms);
  }
}
