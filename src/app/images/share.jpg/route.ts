import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';

// Havola ulashilganda chiqadigan rasm (og:image). Sanity `siteSettings.ogImage`
// to'ldirilsa o'sha, bo'lmasa repo'dagi zaxira. Manzil doim bir xil: /images/share.jpg
const QUERY = `*[_type == "siteSettings" && _id == "siteSettings"][0].ogImage.asset->url`;
const FALLBACK = '/images/cms/og-image-v2.jpeg';

export const revalidate = 86400;

export async function GET(request: Request) {
  const url = await sanityFetch<string | null>(QUERY, {}, { tags: [SANITY_TAGS.all, SANITY_TAGS.settings] })
    .catch(() => null);
  const location = url ? `${url}?w=1200&h=630&fit=crop&fm=jpg` : new URL(FALLBACK, request.url).toString();
  return new Response(null, { status: 302, headers: { Location: location, 'Cache-Control': 'public, max-age=3600' } });
}
