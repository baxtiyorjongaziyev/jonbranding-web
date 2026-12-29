import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { DUPLICATE_PORTFOLIO_IDS } from '@/lib/portfolio-corrections';
import {
  FALLBACK_COMPARISONS, publishedComparisons, type Comparison, type ComparisonLibrary,
} from '@/lib/comparison-fallbacks';

export type { Comparison };

const QUERY = `{
  "managed": *[_id == "websiteState"][0].comparisonsManaged == true,
  "entries": *[_type == "comparison" && !(_id in path("drafts.**"))] | order(order asc, _createdAt asc) {
    _id, order, kind, hidden, oldName,
    "brand": coalesce(brand, name, title, project->client),
    "slug": project->slug.current,
    "caption": coalesce(caption[$lang], caption.uz),
    "label": coalesce(label[$lang], label.uz),
    "oldImg": coalesce(oldImg.asset->url, beforeImage.asset->url),
    "newImg": coalesce(newImg.asset->url, afterImage.asset->url),
    "oldAsset": coalesce(oldImg.asset._ref, beforeImage.asset._ref),
    "newAsset": coalesce(newImg.asset._ref, afterImage.asset._ref)
  },
  "projects": *[_type == "portfolio" && !(_id in path("drafts.**")) && !(_id in $duplicates)
    && defined(beforeImage.asset) && defined(afterImage.asset) && hideComparison != true] | order(order asc, publishedAt desc) {
    _id, "brand": coalesce(client, title), "slug": slug.current,
    "oldImg": beforeImage.asset->url, "newImg": afterImage.asset->url,
    "kind": coalesce(comparisonStyle, "photo"), "order": comparisonOrder
  }
}`;

export async function fetchComparisons(lang = 'uz'): Promise<Comparison[]> {
  try {
    const result = await sanityFetch<ComparisonLibrary>(QUERY, { lang, duplicates: DUPLICATE_PORTFOLIO_IDS }, {
      tags: [SANITY_TAGS.all, SANITY_TAGS.comparisons, SANITY_TAGS.portfolio, SANITY_TAGS.settings],
    });
    return publishedComparisons(result);
  } catch {
    return FALLBACK_COMPARISONS;
  }
}
