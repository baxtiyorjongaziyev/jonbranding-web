import { logger } from './logger';
import { pickOpsChatId } from './ops-chat';
import { escapeTelegramHtml } from './telegram-html';

export type WebsiteOrder = { name: string; phone: string; note: string };

export async function deliverWebsiteOrder(order: WebsiteOrder, secret?: string) {
  if (!secret?.trim()) throw new Error('Website CRM credential missing');
  const result = await fetch('https://oisha.jonbranding.uz/api/leads', {
    method: 'POST',
    redirect: 'manual',
    signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + secret.trim() },
    body: JSON.stringify(order),
  });
  if (!result.ok) throw new Error('Oisha lead delivery HTTP ' + result.status);
  const receipt = await result.json() as { status?: string; lead_id?: number };
  if (receipt?.status !== 'success' || typeof receipt.lead_id !== 'number'
    || !Number.isSafeInteger(receipt.lead_id) || receipt.lead_id <= 0) {
    throw new Error('Oisha did not confirm an amoCRM lead ID');
  }
  return receipt.lead_id;
}

export async function retryWebsiteOrders(batch: {
  messages: { body: WebsiteOrder; ack(): void; retry(): void }[];
}, env: { OISHA_WEBSITE_LEAD_SECRET?: string }) {
  for (const message of batch.messages) {
    try {
      await deliverWebsiteOrder(message.body, env.OISHA_WEBSITE_LEAD_SECRET);
      message.ack();
    } catch {
      message.retry();
    }
  }
}

/** `jb-website-crm` barcha urinishlarni tugatgan arizalar (wrangler.jsonc dagi dead_letter_queue). */
export const FAILED_ORDERS_QUEUE = 'jb-website-crm-failed';

type WebsiteQueueEnv = {
  OISHA_WEBSITE_LEAD_SECRET?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  TELEGRAM_ERROR_CHAT_ID?: string;
};

/** Ariza CRM'ga tushmadi: jamoa qo'lda kiritsin. Telegram qabul qilmaguncha ariza navbatda qoladi. */
async function alertFailedOrder(order: WebsiteOrder, env: WebsiteQueueEnv) {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN missing');
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    signal: AbortSignal.timeout(10_000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: pickOpsChatId(env),
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      text: [
        "<b>Saytdan kelgan ariza CRM'ga tushmadi, qo'lda kiriting</b>",
        '',
        `<b>Ism:</b> ${escapeTelegramHtml(order.name)}`,
        `<b>Telefon:</b> ${escapeTelegramHtml(order.phone)}`,
        '',
        // Telegram chegarasi: 4096 belgi.
        escapeTelegramHtml(order.note.slice(0, 3000)),
        '',
        "Avval shu raqamni CRM'da qidiring: u bir nechta kontaktda bo'lsa, lid o'zi ochilmaydi.",
      ].join('\n'),
    }),
  });
  const result = await response.json().catch(() => null) as { ok?: boolean; description?: string } | null;
  if (!response.ok || result?.ok !== true) throw new Error(result?.description || `Telegram HTTP ${response.status}`);
}

/** Worker'ning `queue` kirish nuqtasi: ikkala navbat ham shu yerga keladi. */
export async function handleWebsiteQueue(batch: {
  queue: string;
  messages: { body: WebsiteOrder; ack(): void; retry(): void }[];
}, env: WebsiteQueueEnv) {
  if (batch.queue !== FAILED_ORDERS_QUEUE) return retryWebsiteOrders(batch, env);
  for (const message of batch.messages) {
    try {
      await alertFailedOrder(message.body, env);
      message.ack();
    } catch (error) {
      logger.error('[website-crm] failed-order alert not sent', error instanceof Error ? error.message : 'unknown');
      message.retry();
    }
  }
}
