// GitHub Actions: 4B → markazdagi original logo → Sanity. Pullik provayderga zaxira yo'q.
import { buildCoverPrompt, uploadCover, type CoverWriter } from './cover';
import { drawWithCloudflare, PRIMARY_COVER_MODEL, type CloudflareCredentials } from './cloudflare-image';
import { coverKey, KEEP_OWN_IMAGE, type StaticPost } from './drive-covers';

type ConditionalPatch = ReturnType<CoverWriter['patch']> & { ifRevisionId(revision: string): ConditionalPatch };
export interface CloudflareCoverWriter extends CoverWriter {
  createIfNotExists(doc: Record<string, unknown> & { _id: string; _type: string }): Promise<unknown>;
  patch(id: string): ConditionalPatch;
}

interface CoverPost {
  _id: string;
  _rev: string;
  title: string;
  slug: string;
  language?: string;
  date?: string;
  relatedService?: string;
  keywords?: string[];
  coverDriveFileId?: string;
  coverRef?: string;
  coverSource?: string;
  create?: boolean;
}

export interface CloudflareCoverResult {
  done: string[];
  redraw: string[];
  failed: Array<{ file: string; error: string }>;
  remaining: number;
  planned: string[];
}

export interface CloudflareCoverOptions {
  credentials: CloudflareCredentials;
  staticPosts?: StaticPost[];
  dryRun?: boolean;
  /** Yoqmagan 4B rasmi qayta chiziladigan maqolalar; yangisi chiqmaguncha eskisi turadi. */
  redo?: string[];
  prepare(bytes: Uint8Array): Promise<Uint8Array | null>;
}

const SOURCE = 'cloudflare-4b';

/** Bir maqolaning tarjimalari bitta asset oladi; qayta urinish tayyor assetni takror chizmaydi. */
export async function syncCloudflareCovers(writer: CloudflareCoverWriter, limit: number, options: CloudflareCoverOptions): Promise<CloudflareCoverResult> {
  const posts = await writer.fetch<CoverPost[]>(
    '*[_type in ["post", "blogCover"] && !(_id in path("drafts.**")) && defined(slug.current)]{ _id, _rev, title, "slug": slug.current, language, relatedService, keywords, "date": coalesce(publishedAt, _createdAt), coverDriveFileId, coverSource, "coverRef": coverImage.asset._ref }',
  );
  const groups = new Map<string, CoverPost[]>();
  for (const post of posts) {
    const key = coverKey(post.slug);
    // Faqat avtomat chizgan rasm bekor qilinadi: Drive va qo'lda qo'yilganiga tegilmaydi.
    const redo = post.coverSource === SOURCE && !post.coverDriveFileId && options.redo?.includes(key);
    groups.set(key, [...(groups.get(key) ?? []), redo ? { ...post, coverRef: undefined } : post]);
  }
  for (const post of options.staticPosts ?? []) {
    const key = coverKey(post.slug);
    if (!groups.has(key)) groups.set(key, [{ ...post, slug: key, _id: `blogCover-${key}`, _rev: '', create: true }]);
  }
  const pending = [...groups.entries()]
    .filter(([key, group]) => !KEEP_OWN_IMAGE.has(key)
      // Tayyor Drive / qo'lda qo'yilgan rasmga tegilmaydi. 4B tarjimalarining qisman tugagan ishi davom etadi.
      && !group.some((post) => post.coverDriveFileId || (post.coverRef && post.coverSource !== SOURCE))
      && group.some((post) => !post.coverRef))
    .sort(([keyA, a], [keyB, b]) => Number(options.redo?.includes(keyB) ?? false) - Number(options.redo?.includes(keyA) ?? false)
      || Math.max(...b.map((p) => Date.parse(p.date ?? '') || 0)) - Math.max(...a.map((p) => Date.parse(p.date ?? '') || 0)));
  const result: CloudflareCoverResult = { done: [], redraw: [], failed: [], remaining: pending.length, planned: [] };
  for (const [slug, group] of pending.slice(0, Math.max(0, Math.min(10, limit)))) {
    result.planned.push(slug);
    if (options.dryRun) continue; // API generatsiyasi, Sanity create/upload/patch va hisobot yo'q.
    try {
      let assetId = group.find((post) => post.coverRef && post.coverSource === SOURCE)?.coverRef;
      if (!assetId) {
        const main = group.find((post) => post.language === 'uz') ?? group[0];
        const original = await drawWithCloudflare(buildCoverPrompt(main), PRIMARY_COVER_MODEL, options.credentials);
        const printed = await options.prepare(original);
        if (!printed) {
          result.redraw.push(slug);
          continue; // Logosiz yoki markazdan siljigan rasm e'lon qilinmaydi.
        }
        assetId = (await uploadCover(writer, printed, 'image/jpeg', `blog-cover-${slug}-4b.jpg`))._id;
      }
      for (const post of group.filter((item) => !item.coverRef)) {
        let revision = post._rev;
        if (post.create) {
          await writer.createIfNotExists({ _id: post._id, _type: 'blogCover', title: post.title, slug: { _type: 'slug', current: slug } });
          const fresh = await writer.fetch<CoverPost | null>('*[_id == $id][0]{ _rev, coverDriveFileId, "coverRef": coverImage.asset._ref }', { id: post._id });
          if (!fresh || fresh.coverDriveFileId || fresh.coverRef) continue;
          revision = fresh._rev;
        }
        if (!revision) throw new Error('Sanity hujjat versiyasi topilmadi');
        await writer.patch(post._id).ifRevisionId(revision).set({
          coverImage: { _type: 'image', asset: { _type: 'reference', _ref: assetId } },
          coverGeneratedAt: new Date().toISOString(),
          coverSource: SOURCE,
        }).commit();
      }
      result.done.push(slug);
      result.remaining -= 1;
    } catch (error) {
      // Kvota, billing tekshiruvi yoki noaniq API xatosi: boshqa model/provayder/retry yo'q.
      result.failed.push({ file: slug, error: error instanceof Error ? error.message : String(error) });
      break;
    }
  }
  return result;
}
