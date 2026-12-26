// Drive'da rasmi yo'q maqolalarga muqovani Cloudflare AI chizadi (docs/BLOG-AVTOMAT.md, "Muqova").
// Belgi `cloudflare:...` — Drive belgisidan boshqa, shuning uchun rassom keyin rasm saqlasa, o'shanisi almashtiradi.
import { buildCoverPrompt, uploadCover } from './cover';
import { coverKey, KEEP_OWN_IMAGE, type DriveCoverWriter, type PreparedCover, type StaticPost } from './drive-covers';

export const DRAWN_MARKER = 'cloudflare:';
/** 9B: bitta rasm ~1 370 neyron, bepul limit kuniga 10 000. Yaramagan rasm ham hisobga kiradi. */
export const DRAWINGS_PER_DAY = 6;
const COUNTER_ID = 'blogCoverDrawings';

/** Bir xizmatdagi maqolalar bir xil suratga o'xshab qolmasin. */
const VIEWS = [
  'Camera angle: low three-quarter view from the left.',
  'Camera angle: eye level, straight on, subject slightly right of centre.',
  'Camera angle: gently elevated view, subject slightly left of centre.',
  'Camera angle: three-quarter view from the right, a little further back.',
  'Camera angle: close view with the background strongly out of focus.',
];

export function drawingPrompt(post: { slug: string; title: string; relatedService?: string | null; keywords?: string[] | null }): string {
  const sum = [...post.slug].reduce((total, char) => total + (char.codePointAt(0) ?? 0), 0);
  return `${buildCoverPrompt(post)} ${VIEWS[sum % VIEWS.length]}`;
}

export interface DrawnCoverWriter extends DriveCoverWriter {
  createOrReplace(doc: { _id: string; _type: string } & Record<string, unknown>): Promise<unknown>;
}

interface Post {
  _id: string;
  title: string;
  slug: string;
  language?: string | null;
  relatedService?: string | null;
  keywords?: string[] | null;
  date?: string | null;
  marker?: string | null;
  coverRef?: string | null;
  create?: boolean;
}

export interface DrawResult {
  done: string[];
  /** Rasmda logo uchun joy chiqmadi: saytga qo'yilmadi, keyin qayta chiziladi. */
  redraw: string[];
  failed: Array<{ file: string; error: string }>;
  remaining: number;
}

export interface DrawOptions {
  draw: (prompt: string) => Promise<Uint8Array>;
  prepare: (image: { bytes: Uint8Array; mimeType: string }) => Promise<PreparedCover | null>;
  staticPosts?: StaticPost[];
  /** Drive'da rasmi bor, lekin hali qo'yilmagan maqolalar — ularga chizilmaydi. */
  skip?: string[];
  now?: Date;
}

async function attach(writer: DrawnCoverWriter, posts: Post[], assetId: string, marker: string) {
  for (const post of posts) {
    if (post.create) {
      await writer.createIfNotExists({ _id: post._id, _type: 'blogCover', title: post.title, slug: { _type: 'slug', current: post.slug } });
    }
    await writer
      .patch(post._id)
      .set({
        coverImage: { _type: 'image', asset: { _type: 'reference', _ref: assetId } },
        coverGeneratedAt: new Date().toISOString(),
        coverDriveFileId: marker,
      })
      .commit();
  }
}

function groupPosts(posts: Post[], staticPosts: StaticPost[]): Map<string, Post[]> {
  const groups = new Map<string, Post[]>();
  for (const post of posts) {
    const key = coverKey(post.slug);
    if (KEEP_OWN_IMAGE.has(key)) continue;
    groups.set(key, [...(groups.get(key) ?? []), post]);
  }
  for (const post of staticPosts) {
    const key = coverKey(post.slug);
    if (groups.has(key) || KEEP_OWN_IMAGE.has(key)) continue;
    groups.set(key, [{ _id: `blogCover-${key}`, title: post.title, slug: key, date: post.date, create: true }]);
  }
  return groups;
}

/** Muqovasiz maqolalarga chizadi: yangisi birinchi, kuniga ko'pi bilan `DRAWINGS_PER_DAY` urinish. */
export async function drawMissingCovers(writer: DrawnCoverWriter, options: DrawOptions): Promise<DrawResult> {
  const { draw, prepare, staticPosts = [], skip = [], now = new Date() } = options;
  const posts = await writer.fetch<Post[]>(
    `*[_type in ["post", "blogCover"] && !(_id in path("drafts.**")) && defined(slug.current)]{
      _id, title, "slug": slug.current, language, relatedService, keywords,
      "date": coalesce(publishedAt, _createdAt), "marker": coverDriveFileId, "coverRef": coverImage.asset._ref }`,
  );
  const result: DrawResult = { done: [], redraw: [], failed: [], remaining: 0 };
  const missing: Array<{ key: string; main: Post; group: Post[] }> = [];
  for (const [key, group] of groupPosts(posts, staticPosts)) {
    const uncovered = group.filter((post) => !post.marker);
    const drawn = group.find((post) => post.coverRef && post.marker?.startsWith(DRAWN_MARKER));
    // Keyin qo'shilgan tarjima: qayta chizilmaydi, tayyor rasm qo'yiladi.
    if (drawn?.coverRef && uncovered.length) await attach(writer, uncovered, drawn.coverRef, drawn.marker!);
    if (uncovered.length < group.length || skip.includes(key)) continue;
    missing.push({ key, main: group.find((post) => post.language === 'uz') ?? group[0], group });
  }
  missing.sort((a, b) => (Date.parse(b.main.date || '') || 0) - (Date.parse(a.main.date || '') || 0));

  // Limit UTC kuni bilan yangilanadi. Hisob chizishdan OLDIN yoziladi: yiqilgan urinish ham sarf.
  const day = now.toISOString().slice(0, 10);
  const counter = await writer.fetch<{ day?: string; count?: number } | null>(`*[_id == "${COUNTER_ID}"][0]{ day, count }`);
  let used = counter?.day === day ? (counter.count ?? 0) : 0;
  for (const { key, main, group } of missing) {
    if (used >= DRAWINGS_PER_DAY) break;
    used += 1;
    await writer.createOrReplace({ _id: COUNTER_ID, _type: 'blogCoverDrawings', day, count: used });
    try {
      const bytes = await draw(drawingPrompt({ ...main, slug: key }));
      const cover = await prepare({ bytes, mimeType: 'image/jpeg' });
      if (!cover) {
        result.redraw.push(key);
        continue;
      }
      const asset = await uploadCover(writer, cover.bytes, cover.mimeType, `blog-cover-${key}.jpg`);
      await attach(writer, group, asset._id, `${DRAWN_MARKER}${now.toISOString()}`);
      result.done.push(key);
    } catch (error) {
      result.failed.push({ file: key, error: error instanceof Error ? error.message : String(error) });
      break; // limit yoki kalit xatosi — keyingisida ham takrorlanadi
    }
  }
  result.remaining = missing.length - result.done.length;
  return result;
}
