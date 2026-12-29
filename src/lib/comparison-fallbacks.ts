import seed from '@/data/comparisons.json';

export interface Comparison {
  _id: string;
  id: string;
  brand: string;
  slug?: string;
  oldImg?: string;
  oldName?: string;
  newImg: string;
  caption?: string;
  label?: string;
  kind: string;
  order: number;
}

export type CmsComparison = Partial<Comparison> & {
  _id: string;
  hidden?: boolean;
  oldAsset?: string;
  newAsset?: string;
};

export interface ComparisonLibrary {
  managed: boolean;
  entries: CmsComparison[];
  projects: CmsComparison[];
}

export const FALLBACK_COMPARISONS: Comparison[] = seed.map(({
  _id, id, brand, slug, oldImg, oldName, newImg, kind, order,
}) => ({ _id, id, brand, slug, oldImg, oldName, newImg, kind, order }));

// Slugs are optional. A published pair can be shown without linking to a case.
function formatPair(item: CmsComparison): Comparison[] {
  const known = seed.find((row) => row._id === item._id);
  const sameAsset = (asset: string | undefined, pinned: string | undefined) =>
    pinned && (asset === pinned || asset?.startsWith(`image-${pinned}-`));
  const oldImg = sameAsset(item.oldAsset, known?.assets[0]) ? known?.oldImg : item.oldImg;
  const newImg = sameAsset(item.newAsset, known?.assets[1]) ? known?.newImg : item.newImg;
  const oldName = item.oldName?.trim();
  const kind = item.kind || known?.kind || 'logo';
  const brand = item.brand?.trim();
  if (!brand || !newImg || (kind === 'name' ? !oldName : !oldImg || oldImg === newImg && kind !== 'pack')) return [];
  return [{
    _id: item._id,
    id: known?.id || item._id,
    brand,
    slug: item.slug && /^[a-z0-9-]+$/.test(item.slug) ? item.slug : undefined,
    oldImg, oldName, newImg, kind,
    caption: item.caption?.trim(),
    label: item.label?.trim(),
    order: item.order ?? 999,
  }];
}

export function publishedComparisons({ managed, entries, projects }: ComparisonLibrary): Comparison[] {
  const explicit = entries.map((entry) => {
    const initial = !managed && seed.find((row) => row._id === entry._id);
    return initial ? { ...entry, brand: initial.brand, slug: initial.slug, order: initial.order } : entry;
  });
  const existing = new Set(explicit.map(({ _id }) => _id));
  const curated = [
    ...explicit,
    ...(!managed ? FALLBACK_COMPARISONS.filter((entry) => !existing.has(entry._id)) : []),
  ];
  // Respect editorial omissions, including hidden entries. A project may have
  // two separate comparisons, for example a new logo and a new package.
  const reserved = new Set(curated.map(({ slug }) => slug).filter(Boolean));
  const automatic = projects.filter((entry) => entry.slug && !reserved.has(entry.slug));
  return [...curated, ...automatic]
    .filter((entry) => !('hidden' in entry && entry.hidden))
    .flatMap(formatPair)
    .sort((a, b) => a.order - b.order);
}
