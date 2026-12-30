import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { SITE_URL } from '@/lib/seo';

// Havola ulashilganda chiqadigan rasm. Sanity `siteSettings.ogImage` to'ldirilsa
// o'sha, bo'lmasa repo'dagi logo. Manzil ildizda: `/images/*` ni Cloudflare faqat
// tayyor fayldan beradi, u yerdagi route ishlamaydi (wrangler.jsonc).
const QUERY = `*[_type == "siteSettings" && _id == "siteSettings"][0].ogImage.asset->url`;
const FALLBACK = '/images/cms/og-image-v2.jpeg';

export const dynamic = 'force-dynamic';

export async function GET() {
  const url = await sanityFetch<string | null>(QUERY, {}, { tags: [SANITY_TAGS.all, SANITY_TAGS.settings] })
    .catch(() => null);
  const location = url ? `${url}?w=1200&h=630&fit=crop&fm=jpg` : `${SITE_URL}${FALLBACK}`;
  return new Response(null, { status: 302, headers: { Location: location, 'Cache-Control': 'public, max-age=3600' } });
}
