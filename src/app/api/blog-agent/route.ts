import { randomUUID } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { client, SANITY_TAGS } from '@/sanity/lib/client';
import { safeCompare } from '@/lib/security';
import { logger } from '@/lib/logger';
import { slugify } from '@/lib/slug';
import markdownIndex from '@/lib/blog-markdown-index.json';
import { SITE_URL } from '@/lib/seo';
import { getLocalizedAbsoluteUrl } from '@/lib/i18n/locale';
import { escapeTelegramHtml, opsChatId, sendTelegramIfConfigured } from '@/lib/services/telegram-service';
import {
  getSanityWriteDiagnostic,
  getSanityWriteToken,
  SANITY_WRITE_TOKEN_ENV,
} from '@/lib/sanity-write';
import { attachCover, backfillCovers, type BackfillResult } from '@/lib/blog-autopilot/cover';
import { DRIVE_COVER_KEY_ENV, driveCoversConfigured, driveNoticeSince, logoGraceBefore, syncDriveCovers, type DriveSyncResult } from '@/lib/blog-autopilot/drive-covers';
import { generateArticle } from '@/lib/blog-autopilot/generate';
import { pingIndexNow, resubmitGoogleSitemap } from '@/lib/blog-autopilot/indexing';
import { markdownToPortableText } from '@/lib/blog-autopilot/portable-text';
import { checkArticleQuality, type GeneratedArticle, type QualityIssue } from '@/lib/blog-autopilot/quality';
import { isDuplicateTopic, normalizeTitle, pickTopic, topicFromTitle, type BlogTopic, type ExistingPost } from '@/lib/blog-autopilot/topics';

// Kunlik blog avtomati (docs/BLOG-AVTOMAT.md). Cloudflare cron har kuni 09:00 (Toshkent)
// shu yo'lni Bearer CRON_SECRET bilan chaqiradi. Bitta chuqur o'zbekcha maqola:
// mavzu → Gemini → sifat qo'riqchisi → e'lon (yoki qoralama + Telegram) → IndexNow/Google.
export const maxDuration = 300;

const MAX_ATTEMPTS = 2;
/** Har chaqiruvda eski maqolalardan nechtasiga muqova generatsiya qilinadi (kuniga 3 chaqiruv). */
const BACKFILL_PER_RUN = 2;
const BACKFILL_MAX = 5;
/** Har chaqiruvda Google Drive papkasidan nechta tayyor muqova olinadi. */
const DRIVE_PER_RUN = 5;
const AUTHOR = 'Baxtiyorjon Gaziyev';

/** Faqat CRON_SECRET: amoCRM cron kaliti blogga yozolmasin. */
function isBlogCronRequest(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  const header = req.headers.get('authorization') || '';
  if (!secret || !header.startsWith('Bearer ')) return false;
  return safeCompare(header.slice(7).trim(), secret);
}

type SanityWriter = ReturnType<typeof client.withConfig>;

/**
 * Muqova obuna orqali chiziladi va Drive papkasidan olinadi (egasining qarori, 2026-12-23).
 * Pullik rasm API'si faqat BLOG_COVERS=api bo'lsa ishlaydi.
 */
function apiCoversEnabled(): boolean {
  return process.env.BLOG_COVERS?.trim().toLowerCase() === 'api';
}

/** Telegram xabari 4096 belgidan oshmasin: mos kelmagan fayllardan shunchasi nomma-nom yoziladi. */
const UNMATCHED_SHOWN = 10;

/**
 * Drive papkasidagi tayyor muqovalar — zaxira yo'l; sozlanmagan bo'lsa null.
 * Asosiy yo'l GitHub Actions: u logoni bosib qo'yadi. Bu yerda faqat ikki kundan beri olinmagan fayllar.
 */
async function runDriveCovers(writer: SanityWriter): Promise<DriveSyncResult | { error: string } | null> {
  if (!driveCoversConfigured()) return null;
  try {
    const now = new Date();
    const result = await syncDriveCovers(writer, DRIVE_PER_RUN, {
      since: driveNoticeSince(now),
      before: logoGraceBefore(now),
      staticPosts: markdownIndex.uz,
    });
    if (result.done.length) {
      revalidateTag(SANITY_TAGS.post, 'max');
      revalidateTag(SANITY_TAGS.all, 'max');
    }
    if (result.failed.length) logger.warn('[blog-agent] drive covers failed', result.failed);
    // Egasi nazorati: saytga qo'yilgan har bir Drive muqovasi haqida darhol xabar.
    if (result.done.length || result.failed.length || result.unmatchedNew.length) {
      const lines = [
        ...result.done.map((slug) => `⚠️ logosiz: ${escapeTelegramHtml(getLocalizedAbsoluteUrl(SITE_URL, 'uz', `/blog/${slug}`))}`),
        ...result.failed.map((item) => `⚠️ ${escapeTelegramHtml(item.file)} — ${escapeTelegramHtml(item.error)}`),
        // Jim o'tkazib yuborilmasin: nomi hech bir maqolaga to'g'ri kelmagan fayl.
        ...result.unmatchedNew
          .slice(0, UNMATCHED_SHOWN)
          .map((name) => `❓ ${escapeTelegramHtml(name.slice(0, 120))} — bu nomga mos maqola yo'q`),
        ...(result.unmatchedNew.length > UNMATCHED_SHOWN
          ? [`…va yana ${result.unmatchedNew.length - UNMATCHED_SHOWN} ta mos kelmagan fayl`]
          : []),
      ];
      const hint = result.unmatchedNew.length
        ? `\n\nFayl nomi maqola manzili bilan bir xil bo'lsin (to'g'ri nomlar: ${SITE_URL}/api/blog-covers/queue).`
        : '';
      const plainHint = result.done.length ? "\n\nIkki kunda logo bosilmadi: rasmda bo'sh ko'k yuza yo'q yoki jarayon ishlamayapti (GitHub → Actions → Blog covers with logo)." : '';
      await notifyOwner(
        `<b>Blog muqovasi: Drive papkasi</b>\n${lines.join('\n')}${plainHint}${hint}\n\nYoqmasa: Drive'dagi faylni almashtiring yoki Sanity'da "Blog cover (auto)" maydonini o'zgartiring.`,
      ).catch((error) => logger.warn('[blog-agent] drive covers notify failed', error));
    }
    return result;
  } catch (error) {
    logger.warn('[blog-agent] drive covers error', error);
    const message = error instanceof Error ? error.message : String(error);
    // Papka o'qilmasa (ruxsat, kalit) egasi bilsin — aks holda rasm saqlanadi-yu, hech narsa bo'lmaydi.
    await notifyOwner(
      `<b>Blog muqovasi: Drive papkasi o'qilmadi</b>\n${escapeTelegramHtml(message.slice(0, 300))}\n\nTekshiring: papka servis hisobiga ulashilganmi, ${DRIVE_COVER_KEY_ENV} to'g'rimi.`,
    ).catch((notifyError) => logger.warn('[blog-agent] drive covers notify failed', notifyError));
    return { error: message };
  }
}

/** `logo=a,b&plain=c` dagi slug'lar; begona belgi o'tmaydi. */
const reportedSlugs = (value: string | null) => (value ?? '').split(',').filter((slug) => /^[\w-]{1,150}$/.test(slug)).slice(0, 20);

/** GitHub Actions logoni bosib, muqovani qo'ydi (scripts/blog-cover-sync.ts): kesh yangilanadi, egasiga xabar boradi. */
async function reportLogoCovers(logo: string[], plain: string[]) {
  revalidateTag(SANITY_TAGS.post, 'max');
  revalidateTag(SANITY_TAGS.all, 'max');
  const url = (slug: string) => escapeTelegramHtml(getLocalizedAbsoluteUrl(SITE_URL, 'uz', `/blog/${slug}`));
  const lines = [
    ...logo.map((slug) => `✅ logo bilan: ${url(slug)}`),
    ...plain.map((slug) => `⚠️ logosiz (rasmda bo'sh ko'k yuza topilmadi): ${url(slug)}`),
  ];
  if (!lines.length) return;
  await notifyOwner(
    `<b>Blog muqovasi qo'yildi</b>\n${lines.join('\n')}\n\nYoqmasa: Drive'dagi faylni almashtiring yoki Sanity'da "Blog cover (auto)" maydonini o'zgartiring.`,
  ).catch((error) => logger.warn('[blog-agent] logo covers notify failed', error));
}

/** Eski maqolalar muqovasi; xato maqola e'lonini to'xtatmaydi. */
async function runCoverBackfill(writer: SanityWriter, limit: number): Promise<BackfillResult | null> {
  if (!apiCoversEnabled() || limit <= 0) return null;
  try {
    const result = await backfillCovers(writer, Math.min(limit, BACKFILL_MAX));
    if (result.done.length) {
      revalidateTag(SANITY_TAGS.post, 'max');
      revalidateTag(SANITY_TAGS.all, 'max');
    }
    if (result.failed.length) logger.warn('[blog-agent] cover backfill failed', result.failed);
    return result;
  } catch (error) {
    logger.warn('[blog-agent] cover backfill error', error);
    return null;
  }
}

async function notifyOwner(text: string) {
  const chatId = opsChatId(process.env.BLOG_TELEGRAM_CHAT_ID);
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
    if (markdownIndex.uz.some((post) => post.slug === candidate)) continue;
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

  // Logo jarayonining hisoboti: maqola ham, rasm ham yozilmaydi, avtomat o'chiq bo'lsa ham qabul qilinadi.
  if (params.has('logo') || params.has('plain')) {
    const [logo, plain] = [reportedSlugs(params.get('logo')), reportedSlugs(params.get('plain'))];
    await reportLogoCovers(logo, plain);
    return NextResponse.json({ reported: logo.length + plain.length });
  }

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

  // Faqat muqovalar: GET /api/blog-agent?covers=3 — maqola yozmasdan eski maqolalarga muqova.
  const coversOnly = Number.parseInt(params.get('covers') || '', 10);
  if (Number.isFinite(coversOnly) && coversOnly > 0 && !dryRun) {
    const drive = await runDriveCovers(writer);
    return NextResponse.json({ drive, covers: await runCoverBackfill(writer, coversOnly) });
  }

  try {
    // Cron qayta urinsa ikkinchi maqola chiqmasin: bugun avtomat yozgan post bo'lsa — to'xtaymiz.
    if (!dryRun && !force) {
      const today = await writer.fetch<number>(
        'count(*[_type == "post" && defined(autopilotTopicId) && _createdAt >= $since])',
        { since: tashkentDayStart(now) },
      );
      if (today > 0) {
        // Kunlik qayta urinish chaqiruvlari bekor ketmasin: eski maqolalarga muqova qo'yamiz.
        // Avval Drive: rassom chizgan muqova AI muqovadan ustun.
        const drive = await runDriveCovers(writer);
        const covers = await runCoverBackfill(writer, BACKFILL_PER_RUN);
        return NextResponse.json({ skipped: true, reason: 'Bugun maqola allaqachon yozilgan', drive, covers });
      }
    }

    // Qoralamalar ham hisobga olinadi — rad etilgan mavzu qayta-qayta chiqmasin.
    const sanityPosts = await writer.fetch<ExistingPost[]>(
      '*[_type == "post" && language == "uz"]{ title, "slug": slug.current, autopilotTopicId }',
    );
    const existing = [...sanityPosts, ...markdownIndex.uz];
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
    const existingTitles = new Set(existing.map((post) => normalizeTitle(post.title ?? '')).filter(Boolean));
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      logger.info('[blog-agent] generating', { topic: topic.id, attempt });
      article = await generateArticle(topic, issues);
      issues = checkArticleQuality(article, { serviceHref: topic.serviceHref, now });
      if (!force && existingTitles.has(normalizeTitle(article.title))) {
        issues.push({ code: 'DUPLICATE_TITLE', message: 'Bu sarlavha allaqachon bor. Tanlangan savolga qayting.' });
      }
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

    // API rejimida muqova e'londan oldin: havola birinchi marta ulashilganda ham to'g'ri rasm chiqsin.
    let coverNote = driveCoversConfigured()
      ? "hozircha chizma, rasm Drive papkasidan logo bilan qo'yiladi (tushgan kuni)"
      : `chizma zaxira — Drive papkasi ulanmagan, Workers secret'i yo'q: ${DRIVE_COVER_KEY_ENV}`;
    if (apiCoversEnabled()) {
      try {
        await attachCover(writer, { _id: doc._id, title: article.title, slug, relatedService: topic.serviceHref, keywords: article.keywords });
        coverNote = 'AI surat';
      } catch (error) {
        logger.warn('[blog-agent] cover generation failed', error);
        coverNote = `chizma zaxira — ${String(error).slice(0, 160)}`;
      }
    }

    revalidateTag(SANITY_TAGS.post, 'max');
    revalidateTag(SANITY_TAGS.all, 'max');
    revalidatePath('/sitemap.xml');
    const pings = [...(await pingIndexNow([url, getLocalizedAbsoluteUrl(SITE_URL, 'uz', '/blog')], SITE_URL)), await resubmitGoogleSitemap(SITE_URL)];
    logger.info('[blog-agent] published', { slug, pings });
    await notifyOwner(`<b>Blogda yangi maqola</b>\n${escapeTelegramHtml(article.title)}\n${url}\nMuqova: ${escapeTelegramHtml(coverNote)}`);
    return NextResponse.json({ published: true, slug, url, topic: topic.id, cover: coverNote, pings });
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
