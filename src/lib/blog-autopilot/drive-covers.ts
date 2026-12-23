// Tashqi rassom (masalan ChatGPT agenti) chizgan muqovalar: Google Drive papkasi → Sanity.
// Fayl nomi = maqola slug'i (`logo-nima.jpg`). Papka servis hisobiga "Viewer" qilib ulashiladi.
// Drive'dagi rasm har doim ustun: AI yoki chizma muqovani almashtiradi. docs/BLOG-AVTOMAT.md.
import { translatedBlogSlug } from '@/lib/i18n/blog-slugs';
import { getLocalizedAbsoluteUrl } from '@/lib/i18n/locale';
import { slugify } from '@/lib/slug';
import { buildCoverPrompt, type CoverWriter } from './cover';
import { googleAccessToken } from './indexing';

const DRIVE_API = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.readonly';
/** Sanity va Worker xotirasi uchun chegara. */
const MAX_BYTES = 20 * 1024 * 1024;

export interface DriveCoverFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
}

interface DrivePost {
  _id: string;
  title: string;
  slug: string;
  coverDriveFileId?: string | null;
  coverRef?: string | null;
  /** Hujjat hali yo'q: rasm qo'yishdan oldin `blogCover` ochiladi. */
  create?: boolean;
}

/** Faqat kodda (src/posts) turgan maqola — Sanity'da `post` hujjati yo'q. */
export interface StaticPost {
  slug: string;
  title: string;
  date?: string;
}

export interface DriveCoverWriter extends CoverWriter {
  createIfNotExists(doc: { _id: string; _type: string } & Record<string, unknown>): Promise<unknown>;
}

/** Muqovasi ataylab haqiqiy loyiha surati bo'lgan maqola (getBlogCoverImage) — navbatga qo'yilmaydi. */
const KEEP_OWN_IMAGE = new Set(['dokonga-nom-tanlash']);

/** Manzili boshqa bo'lgan inglizcha va xitoycha tarjimalar (ruschalari — `translatedBlogSlug` da). */
const OTHER_SLUGS: Record<string, string> = {
  'how-to-protect-brand-from-theft-2026': 'brendni-ogrilikdan-himoya-qilish',
  'how-much-does-patent-cost-2026': 'patentlash-narxi-qancha-2026',
  'trademark-registration-guide-uzbekistan-2026': 'tovar-belgisini-royxatdan-otkazish-qollanma',
  'expedited-trademark-registration-2026': 'tezkor-patentlash-10-kunda-2026',
  'international-trademark-madrid-system-2026': 'xalqaro-patentlash-madrid-tizimi-2026',
  'logo-trademark-registration-why-cant-wait-2026': 'logotipni-patentlash-kechiktirib-bolmaydi-2026',
};

/** Manzili boshqa bo'lgan tarjima ham o'zbekcha maqola bilan bitta rasmni oladi. */
const coverKey = (slug: string) => {
  const key = slug.toLowerCase();
  return OTHER_SLUGS[key] ?? translatedBlogSlug('uz', key);
};

export interface DriveSyncResult {
  done: string[];
  failed: Array<{ file: string; error: string }>;
  /** Hech bir maqola slug'iga to'g'ri kelmagan fayl nomlari. */
  unmatched: string[];
  /** Shulardan `since` dan keyin qo'yilganlari — egasiga bir marta xabar qilish uchun. */
  unmatchedNew: string[];
  remaining: number;
  /** Saytga logosiz chiqqan muqovalar. */
  plain: string[];
  /** Logo uchun joy topilmadi: maqola navbatda qoladi, rassom qayta chizadi. */
  redraw: string[];
}

export interface PreparedCover {
  bytes: Uint8Array;
  mimeType: string;
  /** Original logo bosildimi. */
  logo: boolean;
}

export interface DriveSyncOptions {
  /** Mos kelmagan fayllardan shundan keyingilari `unmatchedNew` ga tushadi. */
  since?: Date;
  /** Shu vaqtdan keyin qo'yilgan fayllarga tegilmaydi. */
  before?: Date;
  /** Faqat kodda turgan maqolalar (blog-markdown-index.json → uz). */
  staticPosts?: StaticPost[];
  /** Saytga chiqishdan oldingi ishlov (logo). null — bu rasm yaramaydi, qayta chizilsin. */
  prepare?: (image: { bytes: Uint8Array; mimeType: string }, attempt: number) => Promise<PreparedCover | null>;
}

/** Papka ID'si: to'liq havola berilsa ham ichidan ajratib oladi. */
export function driveFolderId(raw = process.env.BLOG_COVER_DRIVE_FOLDER_ID): string | null {
  const value = (raw || '').trim();
  if (!value) return null;
  const fromUrl = /\/folders\/([\w-]+)/.exec(value)?.[1];
  const id = fromUrl || value;
  return /^[\w-]{10,}$/.test(id) ? id : null;
}

/**
 * Faqat muqova papkasini o'qiydigan kalit. Umumiy GOOGLE_SERVICE_ACCOUNT_JSON ataylab ishlatilmaydi:
 * Worker'da u bo'lsa, kunlik content-agent ham Drive'ga kirib, keyslarni tasdiqsiz e'lon qila boshlaydi.
 */
export const DRIVE_COVER_KEY_ENV = 'BLOG_COVER_SERVICE_ACCOUNT_JSON';

export function driveCoversConfigured(): boolean {
  return !!driveFolderId() && !!process.env[DRIVE_COVER_KEY_ENV]?.trim();
}

function serviceAccount(): { client_email: string; private_key: string } {
  let raw = (process.env[DRIVE_COVER_KEY_ENV] || '').trim();
  if (!raw) throw new Error(`${DRIVE_COVER_KEY_ENV} sozlanmagan`);
  if (!raw.startsWith('{')) raw = atob(raw);
  const account = JSON.parse(raw) as { client_email?: string; private_key?: string };
  if (!account.client_email || !account.private_key) throw new Error(`${DRIVE_COVER_KEY_ENV} noto‘g‘ri`);
  return { client_email: account.client_email, private_key: account.private_key };
}

/** `Logo nima.JPG` → `logo-nima`; `slug (1).png` kabi nusxa qo'shimchasi olib tashlanadi. */
export function slugFromFileName(name: string): string {
  const base = name.replace(/\.[a-z0-9]{2,5}$/i, '').trimEnd().replace(/\(\d+\)$/, '');
  return slugify(base);
}

/** Fayl almashtirilganini bilish uchun belgi: ID + oxirgi o'zgarish vaqti. */
export const driveMarker = (file: DriveCoverFile) => `${file.id}:${file.modifiedTime || ''}`;

/** Papkada juda ko'p fayl bo'lsa ham hammasi ko'rilsin (sahifama-sahifa), cheksiz aylanmasin. */
const MAX_LIST_PAGES = 10;

async function listDriveImages(token: string, folderId: string): Promise<DriveCoverFile[]> {
  const files: DriveCoverFile[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < MAX_LIST_PAGES; page++) {
    const url = new URL(DRIVE_API);
    url.searchParams.set('q', `'${folderId}' in parents and trashed = false and mimeType contains 'image/'`);
    url.searchParams.set('fields', 'nextPageToken,files(id,name,mimeType,modifiedTime,size)');
    url.searchParams.set('orderBy', 'modifiedTime desc');
    url.searchParams.set('pageSize', '200');
    url.searchParams.set('supportsAllDrives', 'true');
    url.searchParams.set('includeItemsFromAllDrives', 'true');
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`Drive ro‘yxati ${response.status}: ${(await response.text()).slice(0, 200)}`);
    const data = (await response.json()) as { files?: DriveCoverFile[]; nextPageToken?: string };
    files.push(...(data.files ?? []));
    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }
  return files;
}

async function downloadDriveImage(token: string, file: DriveCoverFile): Promise<Uint8Array> {
  if (Number(file.size || 0) > MAX_BYTES) throw new Error('fayl 20 MB dan katta');
  const response = await fetch(`${DRIVE_API}/${encodeURIComponent(file.id)}?alt=media&supportsAllDrives=true`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw new Error(`Drive yuklash ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!bytes.length) throw new Error('bo‘sh fayl');
  if (bytes.length > MAX_BYTES) throw new Error('fayl 20 MB dan katta');
  return bytes;
}

/**
 * Mos kelmagan fayl haqida bir marta xabar: oldingi Drive tekshiruvidan beri qo'yilganlar.
 * Cron 04/06/08 UTC, lekin 04:00 maqola yozadi va Drive'ga qaramaydi — kunning birinchi
 * tekshiruvi 06:00, u kechagi 08:00 dan beri hammasini ko'radi.
 */
export function driveNoticeSince(now: Date): Date {
  const hours = now.getUTCHours() < 7 ? 22.25 : 2.25;
  return new Date(now.getTime() - hours * 3_600_000);
}

/**
 * Logoni GitHub Actions bosadi (scripts/blog-cover-sync.ts): Worker'ning bepul tarifida CPU yetmaydi.
 * Worker esa zaxira: fayl shuncha vaqt olinmay tursa, uni logosiz qo'yadi — maqola suratsiz qolmasin.
 * Ikki kun: joy topilmagan rasmni rassom ertasi kuni qayta chizishga ulgursin.
 */
export const LOGO_GRACE_HOURS = 48;

export const logoGraceBefore = (now: Date) => new Date(now.getTime() - LOGO_GRACE_HOURS * 3_600_000);

/** Nom to'liq yozilmagan bo'lsa ham topilsin: kamida shuncha belgi va yagona maqola. */
const MIN_PREFIX = 12;

/**
 * Fayl nomidan maqola slug'i: avval aynan o'zi, bo'lmasa yagona old qo'shimcha mosligi
 * (rassom uzun slug'ni qisqartirib yoki ortiqcha so'z qo'shib saqlagan holat).
 */
export function matchSlug(fileSlug: string, slugs: Iterable<string>): string | null {
  const all = [...slugs];
  if (all.includes(fileSlug)) return fileSlug;
  if (fileSlug.length < MIN_PREFIX) return null;
  const close = all.filter((slug) => slug.startsWith(fileSlug) || (slug.length >= MIN_PREFIX && fileSlug.startsWith(slug)));
  return close.length === 1 ? close[0] : null;
}

/**
 * Papkadagi yangi yoki almashtirilgan rasmlarni maqolalarga biriktiradi.
 * Bir slug uchun bir nechta fayl bo'lsa — eng oxirgi o'zgartirilgani olinadi.
 */
export async function syncDriveCovers(writer: DriveCoverWriter, limit: number, options: DriveSyncOptions = {}): Promise<DriveSyncResult> {
  const { since, before, prepare, staticPosts = [] } = options;
  const folderId = driveFolderId();
  if (!folderId) throw new Error('BLOG_COVER_DRIVE_FOLDER_ID sozlanmagan');
  const token = await googleAccessToken(serviceAccount(), DRIVE_SCOPE);
  const files = await listDriveImages(token, folderId);
  const posts = await writer.fetch<DrivePost[]>(
    '*[_type in ["post", "blogCover"] && !(_id in path("drafts.**")) && defined(slug.current)]{ _id, title, "slug": slug.current, coverDriveFileId, "coverRef": coverImage.asset._ref }',
  );
  // Tarjimalar bitta slug'ni bo'lishadi (uz/ru/en/zh alohida hujjat) — rasm hammasiga qo'yiladi.
  const bySlug = new Map<string, DrivePost[]>();
  for (const post of posts) {
    const key = coverKey(post.slug);
    bySlug.set(key, [...(bySlug.get(key) ?? []), post]);
  }
  for (const post of staticPosts) {
    const key = coverKey(post.slug);
    if (bySlug.has(key) || KEEP_OWN_IMAGE.has(key)) continue;
    // ID'da nuqta bo'lmasin: Sanity nuqtali hujjatni tokensiz o'qishga bermaydi.
    bySlug.set(key, [{ _id: `blogCover-${key}`, title: post.title, slug: key, create: true }]);
  }

  const result: DriveSyncResult = { done: [], failed: [], unmatched: [], unmatchedNew: [], remaining: 0, plain: [], redraw: [] };
  /** Slug bo'yicha papkadagi fayllar soni: nechanchi marta chizilgani. */
  const attempts = new Map<string, number>();
  const pending: Array<{ file: DriveCoverFile; slug: string; targets: DrivePost[]; ready?: string }> = [];
  for (const file of files) {
    const slug = matchSlug(coverKey(slugFromFileName(file.name)), bySlug.keys());
    const group = slug ? bySlug.get(slug) : undefined;
    if (!slug || !group) {
      result.unmatched.push(file.name);
      const modified = Date.parse(file.modifiedTime || '');
      if (!since || !Number.isFinite(modified) || modified >= since.getTime()) result.unmatchedNew.push(file.name);
      continue;
    }
    attempts.set(slug, (attempts.get(slug) ?? 0) + 1);
    if (attempts.get(slug)! > 1) continue; // eskiroq nusxa
    if (before && !(Date.parse(file.modifiedTime || '') < before.getTime())) continue;
    const targets = group.filter((post) => post.coverDriveFileId !== driveMarker(file));
    // Shu fayl tarjimalardan birida allaqachon tursa (logo bilan) — o'sha rasmning o'zi qo'yiladi.
    const ready = group.find((post) => post.coverRef && post.coverDriveFileId === driveMarker(file))?.coverRef ?? undefined;
    if (targets.length) pending.push({ file, slug, targets, ready });
  }

  const attach = async (file: DriveCoverFile, targets: DrivePost[], assetId: string) => {
    for (const post of targets) {
      if (post.create) {
        await writer.createIfNotExists({
          _id: post._id,
          _type: 'blogCover',
          title: post.title,
          slug: { _type: 'slug', current: post.slug },
        });
      }
      await writer
        .patch(post._id)
        .set({
          coverImage: { _type: 'image', asset: { _type: 'reference', _ref: assetId } },
          coverGeneratedAt: new Date().toISOString(),
          coverDriveFileId: driveMarker(file),
        })
        .commit();
    }
  };

  for (const { file, slug, targets, ready } of pending.slice(0, Math.max(0, limit))) {
    try {
      if (ready) {
        await attach(file, targets, ready);
        result.done.push(slug);
        continue;
      }
      const original = { bytes: await downloadDriveImage(token, file), mimeType: file.mimeType };
      const cover = prepare ? await prepare(original, attempts.get(slug) ?? 1) : { ...original, logo: false };
      if (!cover) {
        result.redraw.push(slug);
        continue;
      }
      const extension = cover.mimeType.includes('png') ? 'png' : cover.mimeType.includes('webp') ? 'webp' : 'jpg';
      const asset = await writer.assets.upload('image', new Blob([cover.bytes as BlobPart], { type: cover.mimeType }), {
        filename: `blog-cover-${slug}.${extension}`,
        contentType: cover.mimeType,
      });
      await attach(file, targets, asset._id);
      result.done.push(slug);
      if (!cover.logo) result.plain.push(slug);
    } catch (error) {
      result.failed.push({ file: file.name, error: error instanceof Error ? error.message : String(error) });
    }
  }
  result.remaining = Math.max(0, pending.length - result.done.length - result.failed.length - result.redraw.length);
  return result;
}

export interface CoverQueueItem {
  slug: string;
  title: string;
  /** Drive'ga shu nom bilan saqlansin. */
  fileName: string;
  url: string;
  prompt: string;
}

interface QueuePost {
  title: string;
  slug: string;
  language?: string | null;
  relatedService?: string | null;
  keywords?: string[] | null;
  date?: string | null;
  covered?: boolean;
}

/** Rassom uchun navbat: Drive'dan muqova olmagan maqolalar, yangisi birinchi. */
export async function coverQueue(
  reader: Pick<CoverWriter, 'fetch'>,
  siteUrl: string,
  limit = 20,
  staticPosts: StaticPost[] = [],
): Promise<CoverQueueItem[]> {
  const posts = await reader.fetch<QueuePost[]>(
    `*[_type in ["post", "blogCover"] && !(_id in path("drafts.**")) && defined(slug.current)]{
      title, "slug": slug.current, language, relatedService, keywords,
      "date": coalesce(publishedAt, _createdAt), "covered": defined(coverDriveFileId) }`,
  );
  // Bir maqola — bitta rasm: tarjimalar navbatda takrorlanmasin, sarlavha imkon qadar o'zbekcha.
  const groups = new Map<string, QueuePost & { covered: boolean }>();
  for (const post of posts) {
    const key = coverKey(post.slug);
    const known = groups.get(key);
    const main = !known || (post.language === 'uz' && known.language !== 'uz') ? post : known;
    groups.set(key, { ...main, slug: key, covered: !!post.covered || !!known?.covered });
  }
  for (const post of staticPosts) {
    const key = coverKey(post.slug);
    if (!groups.has(key) && !KEEP_OWN_IMAGE.has(key)) groups.set(key, { ...post, slug: key, covered: false });
  }
  return [...groups.values()]
    .filter((post) => !post.covered)
    .sort((a, b) => (Date.parse(b.date || '') || 0) - (Date.parse(a.date || '') || 0))
    .slice(0, limit)
    .map((post) => ({
      slug: post.slug,
      title: post.title,
      fileName: `${post.slug}.jpg`,
      url: getLocalizedAbsoluteUrl(siteUrl, 'uz', `/blog/${post.slug}`),
      prompt: buildCoverPrompt(post),
    }));
}
