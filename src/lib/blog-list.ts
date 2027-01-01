import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { blogDates } from '@/lib/blog-publication';
import { getSortedPostsData } from '@/lib/blog-posts';
import type { Locale } from '@/lib/i18n/locale';
import { logger } from '@/lib/logger';

const postsQuery = `*[_type == "post" && !(_id in path("drafts.**")) && coalesce(language, "uz") == $lang && defined(slug.current) && slug.current != ""] | order(publishedAt desc) {
    title,
    "slug": slug.current,
    description,
    "image": image.asset->url,
    "generatedCover": coverImage.asset->url,
    ${blogDates},
    author,
    keywords,
    relatedService
  }`;

/**
 * Blog ro'yxati: repodagi maqolalar va Studio'dagilar, bir slug'da Studio ustun.
 * Fayl tizimi bo'lmasa (Workers) repodagilar build vaqtida yig'ilgan indeksdan keladi.
 */
export async function getBlogList(lang: Locale, covers: Map<string, string> = new Map()): Promise<any[]> {
  let posts: any[] = [];
  try {
    posts = await sanityFetch<any[]>(postsQuery, { lang }, { tags: [SANITY_TAGS.all, SANITY_TAGS.post] });
  } catch (error) {
    logger.error('Failed to fetch blog posts from Sanity', error);
  }
  const markdownPosts = getSortedPostsData(lang).map((post) => ({
    ...post,
    generatedCover: covers.get(post.slug),
    publishedAt: post.date,
    updatedAt: post.date,
  }));
  return Array.from(
    new Map([...markdownPosts, ...(posts ?? [])]
      .filter((post) => typeof post?.slug === 'string' && post.slug.trim().length > 0)
      .map((post) => [post.slug, post])).values(),
  ).sort(
    (a, b) =>
      new Date(b.publishedAt || b.updatedAt || 0).getTime() -
      new Date(a.publishedAt || a.updatedAt || 0).getTime(),
  );
}
