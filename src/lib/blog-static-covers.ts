// Faqat kodda turgan (src/posts, Sanity'da yo'q) maqolalarning muqovasi: Drive'dan olingan rasm
// Sanity'ning alohida `blogCover` hujjatida saqlanadi. docs/BLOG-AVTOMAT.md → "Muqova".
import { logger } from '@/lib/logger';
import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';

/** slug → Sanity CDN URL. Sanity ishlamasa — bo'sh: chizma zaxira ko'rinadi. */
export async function fetchStaticCovers(): Promise<Map<string, string>> {
  try {
    const rows = await sanityFetch<Array<{ slug: string; url: string }>>(
      '*[_type == "blogCover" && !(_id in path("drafts.**")) && defined(coverImage.asset)]{ "slug": slug.current, "url": coverImage.asset->url }',
      {},
      { tags: [SANITY_TAGS.all, SANITY_TAGS.post] },
    );
    return new Map((rows ?? []).map((row) => [row.slug, row.url]));
  } catch (error) {
    logger.warn('[blog] static covers fetch failed', error);
    return new Map();
  }
}
