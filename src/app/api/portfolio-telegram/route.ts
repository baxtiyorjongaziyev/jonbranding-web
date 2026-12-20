import { NextRequest, NextResponse } from 'next/server';
import { slugify } from '@/lib/slug';
import { DUPLICATE_PORTFOLIO_IDS, resolveCanonicalPortfolioSlug } from '@/lib/portfolio-corrections';
import { createClient } from '@sanity/client';
import { listSubfolders, listFiles, downloadFileBuffer } from '@/lib/google-drive';
import { parsePortfolioMetadata } from '@/lib/gemini';
import { safeCompare } from '@/lib/security';
import { isAuthorizedCronRequest } from '@/lib/cron-auth';
import { portfolioQueue, type QueuedGroup } from '@/lib/portfolio-queue';
import { portfolioDocId } from '@/lib/portfolio-dedup';
import { logger } from '@/lib/logger';

export const maxDuration = 60;

type Queue = Awaited<ReturnType<typeof portfolioQueue>>;
const TG_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';

/** Albomning qolgan rasmlari yetib kelishi uchun kutiladigan vaqt. */
const ALBUM_SETTLE_MS = 7000;
/** Ishlov berish yarimda uzilib qolsa, shu vaqtdan keyin qayta urinish mumkin. */
const CLAIM_TTL_MS = 5 * 60 * 1000;

const sanity = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'h6ymmj0v',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  token: process.env.SANITY_TOKEN,
  apiVersion: '2024-04-14',
  useCdn: false,
});

type ChannelPost = {
  message_id: number;
  media_group_id?: string;
  caption?: string;
  text?: string;
  chat: { id: number; username?: string };
  photo?: { file_id: string; width: number }[];
};

/** Drive papka nomlari post nomiga aniq mos kelmaydi, shuning uchun yumshoq solishtirish. */
function normalizeForMatch(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9а-яёўқғҳ]+/gi, '');
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function telegramApi<T>(method: string, params: Record<string, string>): Promise<T | null> {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/${method}?${query}`);
    const data = await res.json();
    return data.ok ? (data.result as T) : null;
  } catch {
    return null;
  }
}

async function downloadTelegramPhoto(fileId: string): Promise<Buffer | null> {
  const file = await telegramApi<{ file_path: string }>('getFile', { file_id: fileId });
  if (!file?.file_path) return null;
  const res = await fetch(`https://api.telegram.org/file/bot${TG_BOT_TOKEN}/${file.file_path}`);
  if (!res.ok) return null;
  return Buffer.from(await res.arrayBuffer());
}

async function imagesFromDrive(title: string, client: string) {
  const parentId = process.env.DRIVE_PARENT_FOLDER_ID;
  if (!parentId) return [];

  try {
    const folders = await listSubfolders(parentId);
    const targets = [title, client].filter(Boolean).map(normalizeForMatch);
    const folder = folders.find((item) => {
      const name = normalizeForMatch(item.name);
      return targets.some((target) => target.length > 2 && (name.includes(target) || target.includes(name)));
    });
    if (!folder) return [];

    const files = await listFiles(folder.id);
    const images = files.filter((file) => file.mimeType.startsWith('image/')).slice(0, 8);

    return Promise.all(
      images.map(async (image) => ({
        buffer: await downloadFileBuffer(image.id),
        filename: image.name,
        contentType: image.mimeType,
      }))
    );
  } catch (error) {
    logger.error('[portfolio-telegram] Drive qidiruvi muvaffaqiyatsiz:', error);
    return [];
  }
}

async function imagesFromTelegram(fileIds: string[]) {
  const results = [];
  const ids = fileIds.slice(0, 8);
  for (let index = 0; index < ids.length; index += 1) {
    const buffer = await downloadTelegramPhoto(ids[index]);
    if (buffer) {
      results.push({ buffer, filename: `telegram-${index + 1}.jpg`, contentType: 'image/jpeg' });
    }
  }
  return results;
}

/**
 * Bir nechta webhook chaqiruvi bitta albomni baravar ko'rishi mumkin — faqat
 * bittasi ishlov berishi uchun tranzaksiya bilan "band qilamiz".
 */
async function claimGroup(queue: Queue, key: string): Promise<QueuedGroup | null> {
  return queue.change(key, (data) => {
    if (!data) return null;
    if (data.processed) return null;
    if (data.claimedAt && Date.now() - data.claimedAt < CLAIM_TTL_MS) return null;
    if (Date.now() - data.updatedAt < ALBUM_SETTLE_MS - 1000) return null;

    return { claimedAt: Date.now() };
  });
}

async function draftGroup(queue: Queue, key: string, group: QueuedGroup) {
  const ref = {
    update: (changes: Record<string, string | boolean | null>) =>
      queue.change(key, (current) => {
        if (!current || current.updatedAt !== group.updatedAt)
          throw new Error('Album changed during processing');
        return changes;
      }),
  };

  try {
    // Post matnidan barqaror ID — portfolio-bot ham aynan shu ID'ni hisoblaydi,
    // shuning uchun ikkala tizim bir postni ko'rsa ham bitta hujjat qoladi.
    const docId = portfolioDocId(group.caption);
    if (!docId) {
      await ref.update({ processed: true, skippedReason: 'matn juda qisqa' });
      return { title: group.caption.slice(0, 60), status: 'skipped' };
    }

    // Rasmlarni yuklashdan oldin tekshiramiz — bekorga upload qilmaslik uchun.
    const draftId = 'drafts.' + docId;
    const already = await sanity.fetch<string | null>('*[_id in $ids][0]._id', { ids: [docId, draftId] });
    if (already) {
      await ref.update({ processed: true, skippedReason: 'hujjat mavjud' });
      return { title: group.caption.slice(0, 60), status: 'skipped' };
    }

    const meta = await parsePortfolioMetadata(group.caption);
    if (!meta.isPortfolioCase) {
      await ref.update({
        processed: true,
        skippedReason: 'portfolio keys emas (kontent/reklama/maslahat posti)',
      });
      return { title: meta.title, status: 'skipped', reason: 'Not a portfolio case' };
    }

    const slug = resolveCanonicalPortfolioSlug(slugify(meta.title));

    const existing = await sanity.fetch<{
      _id: string;
      _type: string;
      tags?: string[];
      results?: Array<{ _key: string; metric: string; value: string }>;
      description?: string;
      coverImage?: { asset?: { _ref?: string } };
      galleryImages?: Array<{ _key?: string; asset?: { _ref?: string } }>;
    } | null>(
      '*[_type == "portfolio" && slug.current == $slug && !(_id in $duplicateIds) && !(_id in path("drafts.**")) && !(_id in path("versions.**"))][0]',
      { slug, duplicateIds: DUPLICATE_PORTFOLIO_IDS }
    );

    if (
      existing &&
      (await sanity.fetch<boolean>('defined(*[_id == $id][0])', { id: 'drafts.' + existing._id }))
    ) {
      throw new Error('Existing editorial draft requires review');
    }

    let images = await imagesFromDrive(meta.title, meta.client);
    const source = images.length > 0 ? 'drive' : 'telegram';
    if (images.length === 0) images = await imagesFromTelegram(group.photos);

    if (images.length === 0 && !existing) {
      await ref.update({ claimedAt: null, lastError: 'rasm topilmadi' });
      return { title: meta.title, status: 'failed', reason: 'Na Drive papkasi, na postda rasm topilmadi' };
    }

    const assets: string[] = [];
    for (const image of images) {
      try {
        const asset = await sanity.assets.upload('image', image.buffer, {
          filename: image.filename,
          contentType: image.contentType,
        });
        assets.push(asset._id);
      } catch (uploadErr) {
        logger.warn('[portfolio-telegram] Rasm yuklashda xatolik:', uploadErr);
      }
    }

    if (images.length && !assets.length) throw new Error('Image upload failed');
    if (existing) {
      // Mavjud portfolio boyitiladi (enrich)
      const patchData: Record<string, any> = {};

      if (assets.length > 0) {
        const existingRefs = new Set<string>();
        if (existing.coverImage?.asset?._ref) existingRefs.add(existing.coverImage.asset._ref);
        if (existing.galleryImages) {
          existing.galleryImages.forEach((img) => {
            if (img.asset?._ref) existingRefs.add(img.asset._ref);
          });
        }

        const newAssets = assets.filter((id) => !existingRefs.has(id));
        if (newAssets.length > 0) {
          const currentGallery = existing.galleryImages || [];
          patchData.galleryImages = [
            ...currentGallery,
            ...newAssets.map((id, i) => ({
              _type: 'image',
              _key: `gallery_enriched_${Date.now()}_${i}`,
              asset: { _type: 'reference', _ref: id },
            })),
          ];

          if (!existing.coverImage?.asset?._ref) {
            patchData.coverImage = { _type: 'image', asset: { _type: 'reference', _ref: newAssets[0] } };
          }
        }
      }

      // Teglar
      const mergedTags = Array.from(new Set([...(existing.tags || []), ...(meta.tags || [])])).filter(
        Boolean
      );
      if (mergedTags.length > 0 && mergedTags.length !== (existing.tags || []).length) {
        patchData.tags = mergedTags;
      }

      // Natijalar
      const currentResults = existing.results || [];
      const existingMetrics = new Set(currentResults.map((r) => r.metric.toLowerCase().trim()));
      const newResults = (meta.results || []).filter(
        (r) => !existingMetrics.has(r.metric.toLowerCase().trim())
      );
      if (newResults.length > 0) {
        patchData.results = [
          ...currentResults,
          ...newResults.map((r, i) => ({
            _key: `result_enriched_${Date.now()}_${i}`,
            metric: r.metric,
            value: r.value,
          })),
        ];
      }

      // Tavsif
      if (
        !existing.description ||
        (meta.description && meta.description.length > existing.description.length)
      ) {
        patchData.description = meta.description;
      }

      if (Object.keys(patchData).length > 0) {
        // create fails on a race with an editor. Never patch a published document.
        const copy: Record<string, unknown> = { ...existing };
        for (const field of ['_id', '_rev', '_createdAt', '_updatedAt', '_system']) delete copy[field];
        await sanity.create({ ...copy, ...patchData, _type: 'portfolio', _id: 'drafts.' + existing._id });
      }
      const changed = Object.keys(patchData).length > 0;
      await ref.update({
        processed: true,
        sanityId: changed ? 'drafts.' + existing._id : existing._id,
        action: changed ? 'draft' : 'unchanged',
      });
      return { title: meta.title, status: changed ? 'draft' : 'unchanged', imageCount: images.length };
    }

    const created = await sanity.createIfNotExists({
      _id: draftId,
      _type: 'portfolio',
      title: meta.title,
      slug: { _type: 'slug', current: slug },
      client: meta.client,
      category: meta.category,
      tags: meta.tags,
      description: meta.description,
      coverImage: { _type: 'image', asset: { _type: 'reference', _ref: assets[0] } },
      galleryImages: assets.slice(1).map((id, i) => ({
        _type: 'image',
        _key: `gallery_${i}`,
        asset: { _type: 'reference', _ref: id },
      })),
      results: meta.results.map((item, i) => ({
        _key: `result_${i}`,
        metric: item.metric,
        value: item.value,
      })),
      featured: false,
    });

    await ref.update({ processed: true, sanityId: created._id });
    return { title: meta.title, status: `draft (${source})`, imageCount: images.length };
  } catch {
    await ref.update({ claimedAt: null, lastError: 'Portfolio draft failed' });
    return { status: 'failed' };
  }
}

/** Telegram webhook: post kelganda darhol chaqiriladi. */
async function handleWebhook(request: NextRequest) {
  const update = await request.json().catch(() => null);
  const post: ChannelPost | undefined = update?.channel_post;
  if (!post) return NextResponse.json({ ok: true });

  const channel = (process.env.TG_PORTFOLIO_CHANNEL || 'JonBranding').replace(/^@/, '').toLowerCase();
  if ((post.chat.username ?? '').toLowerCase() !== channel) return NextResponse.json({ ok: true });

  const key = post.media_group_id ?? `msg_${post.chat.id}_${post.message_id}`;
  const queue = await portfolioQueue();
  const caption = post.caption ?? post.text ?? '';
  const largest = post.photo?.length ? post.photo.reduce((a, b) => (a.width > b.width ? a : b)) : null;

  await queue.change(key, (existing) => {
    const photos = existing?.photos ?? [];
    if (largest && !photos.includes(largest.file_id)) photos.push(largest.file_id);

    return {
      caption: caption.length > (existing?.caption.length ?? 0) ? caption : (existing?.caption ?? ''),
      photos,
      updatedAt: Date.now(),
      processed: existing?.processed ?? false,
      claimedAt: existing?.claimedAt ?? null,
    };
  });

  // Albomning qolgan rasmlarini kutamiz, keyin bandlab ishlov beramiz.
  await sleep(ALBUM_SETTLE_MS);

  const group = await claimGroup(queue, key);
  if (!group) return NextResponse.json({ ok: true });
  if (group.caption.trim().length < 20) {
    await queue.change(key, (current) =>
      current?.updatedAt === group.updatedAt ? { processed: true, skippedReason: 'matn juda qisqa' } : null
    );
    return NextResponse.json({ ok: true });
  }

  const result = await draftGroup(queue, key, group);
  if (result.status === 'failed') return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, result });
}

/** Zaxira: webhook o'tkazib yuborgan yozuvlarni kunlik cron yoki qo'lda tozalaydi. */
async function handleSweep() {
  const cutoff = Date.now() - 2 * 60 * 1000;
  const queue = await portfolioQueue();
  const results = [];
  for (const { id, data } of await queue.pending()) {
    if (data.updatedAt > cutoff) continue;
    if (data.caption.trim().length < 20) {
      await queue.change(id, (current) =>
        current?.updatedAt === data.updatedAt ? { processed: true, skippedReason: 'matn juda qisqa' } : null
      );
      continue;
    }
    const group = await claimGroup(queue, id);
    if (group) results.push(await draftGroup(queue, id, group));
  }

  const success = !results.some((result) => result.status === 'failed');
  return NextResponse.json({ success, swept: results.length, results }, { status: success ? 200 : 500 });
}

async function dispatch(request: NextRequest, post: boolean) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const header = request.headers.get('x-telegram-bot-api-secret-token');
  const webhook = post && secret && header && safeCompare(header, secret);
  if (!webhook && !isAuthorizedCronRequest(request)) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  const missing = ['TELEGRAM_BOT_TOKEN', 'SANITY_TOKEN', 'GEMINI_API_KEY', 'PORTFOLIO_FIREBASE_JSON'].filter(
    (key) => !process.env[key]?.trim()
  );
  if (missing.length) {
    return NextResponse.json(
      { success: false, error: 'Sozlanmagan: ' + missing.join(', ') },
      { status: 500 }
    );
  }
  try {
    return webhook ? await handleWebhook(request) : await handleSweep();
  } catch (error) {
    const message =
      error instanceof Error && /^Portfolio (OAuth|queue (query|read|write)) [0-9]{3}$/.test(error.message)
        ? error.message
        : 'Portfolio queue failed';
    logger.error('[portfolio-telegram]', message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  return dispatch(request, true);
}

export async function GET(request: NextRequest) {
  return dispatch(request, false);
}
