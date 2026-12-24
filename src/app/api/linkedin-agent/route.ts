import { NextRequest, NextResponse } from 'next/server';
import { client } from '@/sanity/lib/client';
import { safeCompare } from '@/lib/security';
import { logger } from '@/lib/logger';
import { escapeTelegramHtml, opsChatId, sendTelegramIfConfigured } from '@/lib/services/telegram-service';
import { getSanityWriteToken, SANITY_WRITE_TOKEN_ENV } from '@/lib/sanity-write';
import { correctPortfolioProject, DUPLICATE_PORTFOLIO_IDS } from '@/lib/portfolio-corrections';
import type { PortfolioProject } from '@/lib/portfolio-fallbacks';
import { publishOrganizationPost } from '@/lib/linkedin-autopilot/linkedin-api';
import { checkPost, generatePost, pickSource, type CaseSource, type LinkedInPost, type PostIssue } from '@/lib/linkedin-autopilot/post';

// Kunlik LinkedIn post avtomati (docs/LINKEDIN-AVTOMAT.md). Cloudflare cron blog bilan bir
// vaqtda chaqiradi. LINKEDIN_AUTOPILOT=on bo'lmaguncha hech narsa e'lon qilinmaydi:
// post faqat Telegram'ga ko'rik uchun boradi (egasi tasdiqlashi uchun).
export const maxDuration = 120;

const MAX_ATTEMPTS = 2;

function isCronRequest(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  const header = req.headers.get('authorization') || '';
  if (!secret || !header.startsWith('Bearer ')) return false;
  return safeCompare(header.slice(7).trim(), secret);
}

async function notifyOwner(text: string) {
  const chatId = opsChatId(process.env.BLOG_TELEGRAM_CHAT_ID);
  await sendTelegramIfConfigured(
    (process.env.TELEGRAM_BOT_TOKEN || '').trim(),
    chatId,
    { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true },
    'linkedin-autopilot',
  );
}

function tashkentDate(now: Date): string {
  return new Date(now.getTime() + 5 * 3_600_000).toISOString().slice(0, 10);
}

export async function GET(req: NextRequest) {
  if (!isCronRequest(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const dryRun = req.nextUrl.searchParams.get('dryRun') === '1';
  const mode = process.env.LINKEDIN_AUTOPILOT?.trim().toLowerCase() || 'preview';
  if (mode === 'off' && !dryRun) return NextResponse.json({ skipped: true, reason: 'LINKEDIN_AUTOPILOT=off' });

  const token = getSanityWriteToken();
  if (!token && !dryRun) {
    return NextResponse.json({ error: `${SANITY_WRITE_TOKEN_ENV} sozlanmagan` }, { status: 503 });
  }
  const writer = client.withConfig({ token: token ?? undefined, apiVersion: '2024-04-14', useCdn: false, perspective: 'raw' });
  const now = new Date();
  const id = `linkedin-post-${tashkentDate(now)}`;

  try {
    if (!dryRun && (await writer.fetch<number>('count(*[_id == $id])', { id }))) {
      return NextResponse.json({ skipped: true, reason: 'Bugun post allaqachon tayyorlangan' });
    }
    const [cases, used] = await Promise.all([
      writer.fetch<CaseSource[]>(
        `*[_type == "portfolio" && defined(slug.current) && !(_id in $dup) && !(_id in path("drafts.**"))] | order(publishedAt desc, _createdAt desc)[0...60]{
          "slug": slug.current, title, client, category, industry, city, description, "results": pt::text(results)
        }`,
        { dup: [...DUPLICATE_PORTFOLIO_IDS] },
      ),
      writer.fetch<string[]>('*[_type == "linkedinPost"] | order(_createdAt desc)[0...200].sourceId'),
    ]);
    // Post saytdagi tuzatilgan tavsifga tayanadi: CMS'da eski reklama matni turgan keyslar bor (masalan Revo).
    const source = pickSource(cases.map((item) => correctPortfolioProject(item as unknown as PortfolioProject) as unknown as CaseSource), used, now);

    let post: LinkedInPost | null = null;
    let issues: PostIssue[] = [];
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      post = await generatePost(source, issues);
      issues = checkPost(post, source, now);
      if (!issues.length) break;
    }
    if (!post) throw new Error('Post yozilmadi');
    const passed = issues.length === 0;
    if (dryRun) return NextResponse.json({ dryRun: true, mode, source, passed, issues, post });

    const live = passed && mode === 'on';
    let urn = '';
    if (live) urn = await publishOrganizationPost(post.text);
    const status = live ? 'published' : passed ? 'preview' : 'rejected';
    await writer.create({ _id: id, _type: 'linkedinPost', sourceId: source.id, text: post.text, uz: post.uz, status, urn, issues: issues.map((i) => i.message) });

    // Egasi ruschani o'qimaydi: Telegram'ga faqat o'zbekcha qism (LinkedIn'ga ikki tilda chiqadi).
    const body = `${escapeTelegramHtml(post.uz)}\n\n<i>LinkedIn'ga o'zbek va rus tilida chiqadi.</i>`;
    if (live) {
      await notifyOwner(`<b>LinkedIn'da yangi post</b>\nhttps://www.linkedin.com/feed/update/${escapeTelegramHtml(urn)}\n\n${body}`);
    } else if (passed) {
      await notifyOwner(`<b>LinkedIn post — ko'rik</b> (LINKEDIN_AUTOPILOT=on emas, e'lon qilinmadi)\n\n${body}`);
    } else {
      await notifyOwner(
        `<b>LinkedIn post qoralamada qoldi</b>\nSabablar:\n${issues.map((i) => `• ${escapeTelegramHtml(i.message)}`).join('\n')}\n\n${body}`,
      );
    }
    logger.info('[linkedin-agent] done', { status, source: source.id });
    return NextResponse.json({ status, source: source.id, urn, issues });
  } catch (error) {
    logger.error('[linkedin-agent] Error:', error);
    await notifyOwner(`<b>LinkedIn avtomati xatosi</b>\n${escapeTelegramHtml(String(error))}`).catch(() => undefined);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
