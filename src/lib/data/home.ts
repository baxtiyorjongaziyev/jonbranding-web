import { cache } from 'react';
import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { defaultHome, homeContent, type StudioHome } from '@/lib/home-content';
import { logger } from '@/lib/logger';

const picture = '{ "url": asset->url, "id": asset._ref, "original": originalAsset }';
const media = `{ "url": video.asset->url, file, seconds, posterImage${picture} }`;
const query = `{
  ...*[_type == 'homePage' && _id == 'website-home'][0] {
    sections, "featuredBrands": featuredBrands[]->name,
    slides[]{ "slug": project->slug.current, image${picture}, mobileImage${picture}, detailImage${picture} },
    gallery[]{ "slug": project->slug.current, image${picture} },
    agencyWide${media}, agencyPhone${media}, founder${media}
  },
  "linkedin": *[_type == 'siteSettings' && _id == 'siteSettings'][0].linkedin
}`;

export const fetchHomeContent = cache(async () => {
  try {
    const content = await sanityFetch<StudioHome>(query, {}, {
      tags: [SANITY_TAGS.all, SANITY_TAGS.home, SANITY_TAGS.portfolio, SANITY_TAGS.brands, SANITY_TAGS.settings],
      revalidate: 3600,
    });
    return homeContent(content);
  } catch (error) {
    logger.error('Sanity home page unavailable', error);
    return defaultHome;
  }
});
