import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { staticBrands } from '@/lib/static-data';
import type { Brand } from '@/lib/types';
import { logger } from '@/lib/logger';

const QUERY = `
  *[_type == "brand"] | order(coalesce(order, 999) asc) {
    _id,
    "name": name,
    "logo": coalesce(logo.asset->url, logoUrl),
    "hiddenInHero": coalesce(hiddenInHero, false)
  }
`;

export async function fetchBrands(): Promise<Brand[]> {
  try {
    const data = await sanityFetch<Brand[]>(QUERY, {}, { tags: [SANITY_TAGS.all, SANITY_TAGS.brands] });
    if (Array.isArray(data)) return data.filter(item => item.name && item.logo && (
      /^\/images\/clients\/[\w.-]+$/.test(item.logo)
      || /^https:\/\/cdn\.sanity\.io\/images\/h6ymmj0v\/production\/[\w.-]+$/.test(item.logo)
    ));
  } catch (e) {
    logger.error('Sanity brands fetch failed, using fallback:', e);
  }
  return staticBrands;
}
