import { randomUUID } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { client, SANITY_TAGS } from '@/sanity/lib/client';
import { safeCompare } from '@/lib/security';
import { logger } from '@/lib/logger';
import { slugify } from '@/lib/slug';
import { SITE_URL } from '@/lib/seo';
import { getLocalizedAbsoluteUrl } from '@/lib/i18n/locale';
import { escapeTelegramHtml, sendTelegramIfConfigured } from '@/lib/services/telegram-service';
import {
  getSanityWriteDiagnostic,
  getSanityWriteToken,
  SANITY_WRITE_TOKEN_ENV,
} from '@/lib/sanity-write';
import { generateArticle } from '@/lib/blog-autopilot/generate';
import { pingIndexNow, resubmitGoogleSitemap } from '@/lib/blog-autopilot/indexing';
import { markdownToPortableText } from '@/lib/blog-autopilot/portable-text';
import { checkArticleQuality, type GeneratedArticle, type QualityIssue } from '@/lib/blog-autopilot/quality';
import { isDuplicateTopic, pickTopic, topicFromTitle, type BlogTopic, type ExistingPost } from '@/lib/blog-autopilot/topics';

// Kunlik blog avtomati (docs/BLOG-AVTOMAT.md). Cloudflare cron har kuni 09:00 (Toshkent)
// shu yo'lni Bearer CRON_SECRET bilan chaqiradi. Bitta chuqur o'zbekcha maqola:
// mavzu → Gemini → sifat qo'riqchisi → e'lon (yoki qoralama + Telegram) → IndexNow/Google.
export const maxDuration = 300;

const MAX_ATTEMPTS = 2;
const AUTHOR = 'Baxtiyorjon Gaziyev';

/** Faqat CRON_SECRET: amoCRM cron kaliti blogga yozolmasin. */
function isBlogCronRequest(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  const header = req.headers.get('authorization') || '';
  if (!secret || !header.startsWith('Bearer ')) return false;
  return safeCompare(header.slice(7).trim(), secret);
}

type SanityWriter = ReturnType<typeof client.withConfig>;

async function notifyOwner(text: string) {
  const chatId = (process.env.BLOG_TELEGRAM_CHAT_ID || process.env.TELEGRAM_ADMIN_CHAT_ID || process.env.TELEGRAM_CHAT_ID || '').trim();
  await sendTelegramIfConfigured(
    (process.env.TELEGRAM_BOT_TOKEN || '').trim(),
    chatId,
    { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true },
    'blog-autopilot',
  );
}

async function uniqueSlug(writer: SanityWriter, base: string): Promise<string> {
  for (let attempt = 1; attempt <= 20; attempt += 1) {
    const candidate = attempt === 1 ? base : `${base}-${attempt}`;
    const taken = await writer.fetch<number>('count(*[_type == "post" && slug.current == $slug])', { slug: candidate });
    if (!taken) return candidate;
  }
  return `${base}-${Date.now()}`;
}

/** Toshkent vaqti bo'yicha bugungi sana boshlanishi (UTC ISO). */
function tashkentDayStart(now: Date): string {
  const local = new Date(now.getTime() + 5 * 3_600_000);
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() - 5 * 3_600_000).toISOString();
}

export async function GET(req: NextRequest) {
  if (!isBlogCronRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const params = req.nextUrl.searchParams;
  const dryRun = params.get('dryRun') === '1';
  const force = params.get('force') === '1';

  // To'xtatish: Workers secret/var BLOG_AUTOPILOT=off (deploy shart emas).
  if (process.env.BLOG_AUTOPILOT?.trim().toLowerCase() === 'off' && !dryRun) {
    return NextResponse.json({ skipped: true, reason: 'BLOG_AUTOPILOT=off' });
  }

  const token = getSanityWriteToken();
  if (!token && !dryRun) {
    logger.error(`[blog-agent] ${SANITY_WRITE_TOKEN_ENV} not configured`);
    return NextResponse.json(
      { error: { code: 'SANITY_WRITE_TOKEN_MISSING', message: 'Sanity yozish tokeni sozlanmagan.', hint: `Workers secret: ${SANITY_WRITE_TOKEN_ENV}` } },
      { status: 503 },
    );
  }
  const writer = client.withConfig({ token: token ?? undefined, apiVersion: '2024-04-14', useCdn: false, perspective: 'raw' });
  const now = new Date();

  try {
    // Cron qayta urinsa ikkinchi maqola chiqmasin: bugun avtomat yozgan post bo'lsa — to'xtaymiz.
    if (!dryRun && !force) {
      const today = await writer.fetch<number>(
        'count(*[_type == "post" && defined(autopilotTopicId) && _createdAt >= $since])',
        { since: tashkentDayStart(now) },
      );
      if (today > 0) return NextResponse.json({ skipped: true, reason: 'Bugun maqola allaqachon yozilgan' });
    }

    // Qoralamalar ham hisobga olinadi — rad etilgan mavzu qayta-qayta chiqmasin.
    const existing = await writer.fetch<ExistingPost[]>(
      '*[_type == "post" && language == "uz"]{ title, "slug": slug.current, autopilotTopicId }',
    );
    const manual = params.get('topic')?.trim().slice(0, 160);
    const topic: BlogTopic | null = manual ? topicFromTitle(manual) : pickTopic(existing, now);
    if (manual && topic && !force && isDuplicateTopic(topic, existing)) {
      return NextResponse.json({ skipped: true, reason: 'Bu mavzuda maqola bor' }, { status: 409 });
    }
    if (!topic) {
      await notifyOwner('<b>Blog avtomati</b>: mavzu rejasi tugadi. src/lib/blog-autopilot/topics.ts ga yangi mavzu qo‘shing.');
      return NextResponse.json({ skipped: true, reason: 'Mavzular tugadi' });
    }

    let article: GeneratedArticle | null = null;
    let issues: QualityIssue[] = [];
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      logger.info('[blog-agent] generating', { topic: topic.id, attempt });
      article = await generateArticle(topic, issues);
      issues = checkArticleQuality(article, { serviceHref: topic.serviceHref, now });
      if (!issues.length) break;
    }
    if (!article) throw new Error('Maqola yozilmadi');
    const passed = issues.length === 0;

    if (dryRun) {
      return NextResponse.json({ dryRun: true, topic, passed, issues, article });
    }

    const slug = await uniqueSlug(writer, slugify(article.title, 80) || slugify(topic.title, 80));
    // Kunlik deterministik ID: bir vaqtda kelgan ikki so'rovdan bittasi create'da yiqiladi.
    const id = force ? randomUUID() : `blog-autopilot-${tashkentDayStart(now).slice(0, 10)}`;
    const doc = {
      _id: passed ? id : `drafts.${id}`,
      _type: 'post',
      title: article.title,
      slug: { _type: 'slug', current: slug },
      description: article.description,
      author: AUTHOR,
      keywords: article.keywords,
      language: 'uz',
      content: markdownToPortableText(article.content),
      faq: article.faq.map((item) => ({ _type: 'faqItem', _key: randomUUID().slice(0, 12), ...item })),
      autopilotTopicId: topic.id,
      relatedService: topic.serviceHref,
      publishedAt: now.toISOString(),
    };
    await writer.create(doc);
    const url = getLocalizedAbsoluteUrl(SITE_URL, 'uz', `/blog/${slug}`);

    if (!passed) {
      logger.warn('[blog-agent] quality gate failed, saved as draft', { slug, issues: issues.map((i) => i.code) });
      await notifyOwner(
        `<b>Blog avtomati: maqola qoralamada qoldi</b>\n${escapeTelegramHtml(article.title)}\n\nSabablar:\n${issues
          .map((i) => `• ${escapeTelegramHtml(i.message)}`)
          .join('\n')}\n\nSanity Studio'da tuzatib, qo'lda e'lon qiling.`,
      );
      return NextResponse.json({ published: false, draft: true, slug, issues });
    }

    revalidateTag(SANITY_TAGS.post, 'max');
    revalidateTag(SANITY_TAGS.all, 'max');
    revalidatePath('/sitemap.xml');
    const pings = [...(await pingIndexNow([url, getLocalizedAbsoluteUrl(SITE_URL, 'uz', '/blog')], SITE_URL)), await resubmitGoogleSitemap(SITE_URL)];
    logger.info('[blog-agent] published', { slug, pings });
    await notifyOwner(`<b>Blogda yangi maqola</b>\n${escapeTelegramHtml(article.title)}\n${url}`);
    return NextResponse.json({ published: true, slug, url, topic: topic.id, pings });
  } catch (error) {
    logger.error('[blog-agent] Error:', error);
    const diagnostic = getSanityWriteDiagnostic(error);
    await notifyOwner(`<b>Blog avtomati xatosi</b>\n${escapeTelegramHtml(diagnostic?.message ?? String(error))}`).catch(() => undefined);
    if (diagnostic) {
      return NextResponse.json({ error: { code: diagnostic.code, message: diagnostic.message, hint: diagnostic.hint } }, { status: diagnostic.status });
    }
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
