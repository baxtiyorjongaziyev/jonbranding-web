// "Biznes asisstant" guruhi: xato va avtomat xabarlari shu yerga boradi (egasining qarori, 2026-12-07).
const BUSINESS_ASSISTANT_CHAT_ID = '-1003792973489';

/** Xato/avtomat xabarlari manzili. Sotuv chati (TELEGRAM_CHAT_ID) hech qachon tanlanmaydi. */
export function pickOpsChatId(env: Record<string, string | undefined>, preferred?: string): string {
  const [sales, ...candidates] = [env.TELEGRAM_CHAT_ID, preferred, env.TELEGRAM_ERROR_CHAT_ID].map((value) =>
    String(value || '').replace(/^\uFEFF/, '').trim(),
  );
  return candidates.find((id) => id && id !== sales) || BUSINESS_ASSISTANT_CHAT_ID;
}
