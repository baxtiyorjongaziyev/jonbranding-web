import { NextResponse } from 'next/server';
import { readChatBody } from '@/lib/oisha-input';
import { getClientIp, rateLimit } from '@/lib/rate-limit';
import { submitFormSchema } from '@/lib/validation/submit-form';
import { guardLeadRequest } from '@/lib/lead-guard';
import { keepAlive } from '@/lib/keep-alive';
import { logger } from '@/lib/logger';
import { createPdfKey } from '@/lib/pdf-access';
import { runAnalyticsDeliveries } from '@/lib/analytics-delivery';
import { runLeadDeliveries } from '@/lib/lead-contact';
import {
  type CleanLeadData,
  type LeadData,
  type AmoCrmLeadResult,
} from '@/lib/services/lead-types';
import {
  sendTelegramIfConfigured,
  buildTelegramMessage,
  escapeTelegramHtml,
} from '@/lib/services/telegram-service';
import { sendToAmoCrm } from '@/lib/services/amocrm-service';
import {
  queueFailedAmoCrmLead,
  describeAmoCrmError,
} from '@/lib/services/lead-queue-service';
import { attributeAffiliateReferral } from '@/lib/services/affiliate-attribution';
import { saveLeadToInbox, markLeadDelivery } from '@/lib/services/lead-inbox';

// Re-export types for backward compatibility with existing tests and modules
export type { CleanLeadData, LeadData, AmoCrmLeadResult };

function cleanSecret(value: string | undefined): string {
  return String(value || '')
    .replace(/^\uFEFF/, '')
    .trim();
}

/**
 * Formalar javobni 15 soniya kutadi, server esa ketma-ket 20 soniyadan oshishi mumkin edi (CRM 12 s,
 * tezlik cheklovi 6 s, analitika 5 s): lid saqlansa ham mijoz "yuborilmadi" degan xatoni ko'rardi.
 */
const RESPONSE_BUDGET_MS = 8_000;

export async function POST(request: Request) {
  const startedAt = Date.now();
  try {
    const ip = getClientIp(request);
    if (!(await rateLimit(`submit-form:${ip}`, 5, 60_000))) {
      return NextResponse.json(
        { ok: false, error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const botToken = cleanSecret(process.env.TELEGRAM_BOT_TOKEN);
    const chatId = cleanSecret(process.env.TELEGRAM_CHAT_ID);

    let body: unknown;
    try { body = await readChatBody(request, 16_384); }
    catch (error) { return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: error instanceof RangeError ? 413 : 400 }); }

    const guard = await guardLeadRequest(request, body, ip, 'submit-form');
    if (guard.action === 'drop') {
      return NextResponse.json({
        ok: true,
        eventId: `lead_${Date.now()}_${Math.random().toString(16).slice(2)}`,
        integrations: {
          telegram: false,
          amoCrm: false,
          amoCrmQueued: false,
          analytics: false,
          analyticsDelivery: null,
        },
      });
    }
    if (guard.action === 'reject') {
      return NextResponse.json(
        { ok: false, error: 'Verification failed. Please reload the page and try again.' },
        { status: 400 }
      );
    }

    const validatedData = submitFormSchema.safeParse(body);
    if (!validatedData.success) {
      return NextResponse.json(
        { ok: false, error: 'Invalid input data', details: validatedData.error.format() },
        { status: 400 }
      );
    }

    const { companyWebsite: _honeypot, turnstileToken: _turnstile, ...cleanData } =
      validatedData.data;

    const cookieHeader = request.headers.get('cookie') || '';
    const userAgent = request.headers.get('user-agent') || '';
    const fbpMatch = cookieHeader.match(/(?:^|;\s*)_fbp=([^;]*)/);
    const fbcMatch = cookieHeader.match(/(?:^|;\s*)_fbc=([^;]*)/);
    const fbp = cleanData.fbp || (fbpMatch ? decodeURIComponent(fbpMatch[1]) : undefined);
    const fbc = cleanData.fbc || (fbcMatch ? decodeURIComponent(fbcMatch[1]) : undefined);

    const leadData: LeadData = {
      ...cleanData,
      analyticsConsent: /(?:^|;\s*)cookie_consent_accepted=true(?:;|$)/.test(cookieHeader),
      eventId: cleanData.eventId || `lead_${Date.now()}_${Math.random().toString(16).slice(2)}`,
      clientIp: ip,
      userAgent,
      fbp,
      fbc,
    };

    // Chek-list PDF'ini faqat telefon raqamini qoldirgan odam ochadi (src/lib/pdf-access.ts).
    const pdfKey = leadData.offerType === 'lead_magnet' && leadData.phone
      ? await createPdfKey(process.env.OISHA_SECRET_KEY)
      : '';
    const pdfAccess = pdfKey ? { pdfKey } : {};

    // Durable acceptance: ariza delivery'dan OLDIN saqlanadi.
    const inbox = await saveLeadToInbox(leadData);
    if (inbox.saved && inbox.duplicate && inbox.delivered) {
      // Shu eventId allaqachon yetkazilgan — qayta yubormaymiz (idempotent).
      return NextResponse.json({ ok: true, eventId: leadData.eventId, duplicate: true, ...pdfAccess });
    }

    // Ariza bitta kanalga yetsa — qabul qilingan. Sekin qolgan kanal va analitika mijozni kuttirmaydi.
    const integrations = { telegram: false, amoCrm: false, amoCrmQueued: false };
    let accept = () => {};
    const accepted = new Promise<void>((resolve) => { accept = resolve; });
    const markAccepted = (channel: Partial<typeof integrations>) => {
      Object.assign(integrations, channel);
      accept();
    };
    if (inbox.saved) accept();

    const deliver = async () => {
      const { fullName, phone } = leadData;
      const threadId = cleanSecret(process.env.TELEGRAM_MESSAGE_THREAD_ID);

      const telegramPayload: Record<string, unknown> = {
        chat_id: chatId,
        text: buildTelegramMessage(leadData),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        ...(threadId ? { message_thread_id: Number(threadId) } : {}),
      };

      const [telegramSuccess, amoCrmResult]: [boolean, AmoCrmLeadResult] = await runLeadDeliveries(
        () => sendTelegramIfConfigured(
          botToken,
          chatId,
          telegramPayload,
          'lead alert',
        ).then((sent) => {
          if (sent) markAccepted({ telegram: true });
          return sent;
        }),
        () => sendToAmoCrm(leadData).catch(async (error: unknown) => {
          logger.error('AmoCRM lead error', error);
          const queued = await queueFailedAmoCrmLead(leadData, error);
          const reason = describeAmoCrmError(error);

          await sendTelegramIfConfigured(
            botToken,
            chatId,
            {
              ...telegramPayload,
              text: [
                '<b>AmoCRMga lead tushmadi</b>',
                '',
                `Sabab: ${escapeTelegramHtml(reason)}`,
                `Backup: ${queued ? 'Firestore queue saqlandi' : 'Firestore queue xato'}`,
                `Mijoz: ${escapeTelegramHtml(fullName)}`,
                ...(phone ? [`Telefon: ${escapeTelegramHtml(phone)}`] : []),
              ].join('\n'),
            },
            'AmoCRM failure alert',
          );

          return { ok: false, queued, error: error instanceof Error ? error.message : String(error) };
        }).then((result: AmoCrmLeadResult) => {
          if (result.ok || result.queued) {
            markAccepted({ amoCrm: result.ok === true, amoCrmQueued: result.queued === true });
          }
          return result;
        }),
      );

      const durable =
        inbox.saved || telegramSuccess || amoCrmResult.ok === true || amoCrmResult.queued === true;

      if (inbox.saved) {
        await markLeadDelivery(
          leadData.eventId as string,
          {
            telegram: telegramSuccess,
            amoCrm: amoCrmResult.ok === true,
            error: amoCrmResult.ok ? undefined : amoCrmResult.error,
          },
          1,
        );
      }

      if (!durable) {
        // Hech qayerda saqlanmadi — mijozga success ko'rsatmaymiz.
        logger.error('Lead not saved anywhere', { eventId: leadData.eventId });
        return NextResponse.json(
          { ok: false, error: 'lead_not_saved', eventId: leadData.eventId },
          { status: 503 }
        );
      }

      // NANPA reserves 555-0100 through 555-0199 for non-working numbers.
      if (/^\+1\d{3}55501\d{2}$/.test(leadData.phone ?? '') && fullName.startsWith('TEST')) {
        return NextResponse.json({
          ok: true, eventId: leadData.eventId, saved: inbox.saved, ...pdfAccess,
          integrations: { telegram: telegramSuccess, amoCrm: amoCrmResult.ok === true, amoCrmQueued: amoCrmResult.queued === true },
        });
      }

      const analyticsDelivery = await runAnalyticsDeliveries(leadData);
      for (const [channel, delivery] of Object.entries(analyticsDelivery.channels)) {
        if (delivery.state === 'failed') {
          logger.error('Analytics delivery failed', {
            channel,
            eventId: leadData.eventId,
            statusCode: delivery.statusCode,
            reason: delivery.reason,
            durationMs: delivery.durationMs,
          });
        }
      }

      await attributeAffiliateReferral(leadData, amoCrmResult);

      return NextResponse.json({
        ok: true,
        eventId: leadData.eventId,
        saved: inbox.saved,
        ...pdfAccess,
        integrations: {
          telegram: telegramSuccess,
          amoCrm: amoCrmResult.ok === true,
          amoCrmQueued: amoCrmResult.queued === true,
          analytics: analyticsDelivery.ok,
          analyticsDelivery,
        },
      });
    };

    const work = deliver();
    void keepAlive(work);

    let timer: ReturnType<typeof setTimeout> | undefined;
    const budget = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, Math.max(0, RESPONSE_BUDGET_MS - (Date.now() - startedAt)));
    });
    const early = Promise.all([accepted, budget]).then(() => {
      work.catch((error: unknown) => logger.error('Submit form background delivery error', error));
      return NextResponse.json({
        ok: true,
        eventId: leadData.eventId,
        saved: inbox.saved,
        ...pdfAccess,
        integrations: { ...integrations, analytics: false, analyticsDelivery: null },
      });
    });
    try {
      return await Promise.race([work, early]);
    } finally {
      clearTimeout(timer);
    }
  } catch (error: unknown) {
    logger.error('Submit form error', error);
    return NextResponse.json(
      { ok: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
