import { geminiGenerateContent, GEMINI_LITE_MODELS } from '@/lib/integrations/gemini-api';
import { logger } from '@/lib/logger';

/**
 * TXXT tavsiyasi uchun LLM chaqiruvi. Avval Oisha backend (u yerda Claude `claude setup-token`
 * obuna tokeni bilan ishlaydi — Workers'da CLI yo'q, shuning uchun token saytga qo'yilmaydi),
 * u javob bermasa — Gemini. Shartnoma: POST {OISHA_API_URL}/api/llm/json {prompt} -> {text}.
 */
export async function txxtLlm(prompt: string): Promise<string> {
  const url = process.env.OISHA_API_URL?.trim();
  const secret = process.env.OISHA_SECRET_KEY?.trim();
  if (url && secret) {
    try {
      const res = await fetch(`${url}/api/llm/json`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Secret-Key': secret },
        body: JSON.stringify({ prompt, purpose: 'txxt' }),
        signal: AbortSignal.timeout(40_000),
      });
      if (!res.ok) throw new Error(`Oisha LLM ${res.status}`);
      const text = String(((await res.json()) as { text?: unknown }).text ?? '');
      if (text) return text;
      throw new Error('Oisha LLM bo\'sh javob');
    } catch (error) {
      logger.warn('TXXT: Oisha LLM ishlamadi, Gemini\'ga o\'tildi', {
        reason: error instanceof Error ? error.message : String(error),
      });
    }
  }
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error('LLM sozlanmagan');
  const data = await geminiGenerateContent(
    {
      contents: [{ parts: [{ text: prompt }] }],
      // 2000 token o'zbekcha javobga yetmasligi ehtimol: yangi modellar avval "o'ylaydi" va bu ham shu limitdan
      // ketadi. 15-dekabrda o'zbekcha sahifada tavsiya 3 marta ketma-ket zaxiraga tushdi, ruschada ishladi.
      generationConfig: { temperature: 0.2, maxOutputTokens: 8_192, responseMimeType: 'application/json' },
    },
    { apiKey, models: GEMINI_LITE_MODELS, timeoutMs: 30_000 },
  );
  const candidate = data.candidates?.[0];
  const text = candidate?.content?.parts?.map((part) => part.text ?? '').join('') ?? '';
  // Uzilgan javobni JSON deb o'qishga urinmaymiz — sababi logda aniq ko'rinsin.
  if (candidate?.finishReason && candidate.finishReason !== 'STOP') {
    throw new Error(`Gemini javobi to'liq emas: ${candidate.finishReason}, ${text.length} belgi`);
  }
  return text;
}
