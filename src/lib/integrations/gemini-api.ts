// Gemini generateContent uchun yagona kirish: model yopilsa yoki band bo'lsa keyingisiga o'tadi.
// Model holati: https://ai.google.dev/gemini-api/docs/deprecations (2026-12-04 da tekshirilgan).
// `@/` importi yo'q — scripts/ ham shu faylni nisbiy yo'l bilan ishlatadi.

/** Sifat muhim ishlar: maqola, audio, tarjima. */
export const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
/** Qisqa matndan JSON ajratish: tez va arzon modellar oldin. */
export const GEMINI_LITE_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'];

export interface GeminiResponse {
  candidates?: Array<{ finishReason?: string; content?: { parts?: Array<{ text?: string }> } }>;
}

interface GeminiOptions {
  apiKey: string;
  /** Env'dagi ustun model; bo'sh bo'lsa ro'yxat boshidan. */
  preferredModel?: string;
  models?: string[];
  timeoutMs?: number;
}

export async function geminiGenerateContent(
  body: object,
  { apiKey, preferredModel = process.env.GEMINI_MODEL, models = GEMINI_MODELS, timeoutMs }: GeminiOptions,
): Promise<GeminiResponse> {
  const queue = [...new Set([preferredModel?.trim(), ...models].filter((m): m is string => !!m))];
  const payload = JSON.stringify(body);
  const failures: string[] = [];
  let detail = '';
  for (const model of queue) {
    let response: Response;
    try {
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: payload,
        redirect: 'manual', // Workers 'error'ni qo'llamaydi (fetch_redirect_error flag); 3xx ok emas — xato bo'ladi
        signal: timeoutMs ? AbortSignal.timeout(timeoutMs) : undefined,
      });
    } catch (error) {
      // Timeout yoki tarmoq uzilishi — model band: 5xx kabi keyingisiga o'tamiz.
      failures.push(`${model}: ${error instanceof Error ? error.name : 'xato'}`);
      continue;
    }
    if (response.ok) return (await response.json()) as GeminiResponse;
    failures.push(`${model}: ${response.status}`);
    detail = (await response.text()).slice(0, 300);
    // 404 — model yopilgan, 429 — kvota, 5xx — band: keyingi model. Boshqa xato modelga bog'liq emas.
    if (response.status !== 404 && response.status !== 429 && response.status < 500) break;
  }
  throw new Error(`Gemini API ${failures.join(', ')}${detail ? ` — ${detail}` : ''}`);
}
