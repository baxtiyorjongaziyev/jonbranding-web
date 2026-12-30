import { urlFor } from '@/sanity/lib/client';
import type { PortfolioProject } from './portfolio-fallbacks';

// Only use a reviewed alternative while BOTH published artworks are still
// present. A new Studio cover or a removed gallery asset wins immediately.
const galleryCovers: Readonly<Record<string, readonly [string, string]>> = {
  'asal-boutique-hotel': ['1000485c0b5a96633f11efd24d7bc8fce5111a56', '1c08d9cb98629a7b37791d989360a733a1fdb0cd'],
  'asl-kids': ['3c16cbd33e4eb7a884b7a2ccb97310b0182dbb82', 'a52abe2052e786e65891f2a52361b64b948632fe'],
  mercato: ['9d8fbda71cfa67318f5182036c5083711c743767', 'f46d1f5d8f4ab24bcb00edafd0176090e97aad8b'],
  muborak: ['3261810871077772bd7dbfb7779dea0177fb1d6d', '90fa879618c5d2e1d4e1510c5ae267dec58b7a8f'],
  rashmilk: ['5ccde5ef2fe891cb0d1126a5f107be1178e36ea0', '8d91df9a39ccb5f74a2d76aa55ab431ac8cb05d3'],
  'feel-it': ['9b81cb7b4c2a3c472bfa3653963fd4e8348670db', 'baae7228bb7cd96901e2474ae722fe59abc6705a'],
  yasira: ['2b7519bf4e7cee3aeef81e887f27c2d57c76da29', 'e2778e9db3b96595952c7686067de088f9a4961f'],
  shirona: ['c20511074994aad8327b59b31215008e6d0f14a8', '72d13e2a8305b9079563bd8bab26888a0aeb2b73'],
  'velzo-brend-tizimi': ['dff7cccb38f9b6bc67d4cc8f0edf0e67f531e70c', '4a1fac2a8dd675f02ec8072621d464ab5974dd6b'],
};

// Frame just the artwork inside these approved design presentations. Coordinates
// are in pixels on the master, before the responsive Sanity width is applied.
const framing = new Map<string, string>([
  ['1c08d9cb98629a7b37791d989360a733a1fdb0cd', '860,390,560,440'], // Asal
  ['a52abe2052e786e65891f2a52361b64b948632fe', '272,226,2016,1420'], // Asl Kids
  ['3f388459ff0a421bc3fd625bc0005c47dfee3a09', '124,246,1750,702'], // Fadak
  ['95bce8590dff61987e875cf80feedd88257c31e1', '322,138,1480,827'], // Marka One
  ['5fb5ee5841f1042bcc1e1ea53d8ed835bae799be', '0,10,626,474'], // Doctor Dental
  ['68e6ace41ffd64b549fb0decd3e0e6f9c2f434e6', '91,70,1738,922'], // To‘maris
  ['11fa28c2e976804d4a290d138f9e523a93c949a2', '440,0,2120,1441'], // Macsfera
  ['8ff41e2d72025c6d449fd3fd1a52e3c1a55723e7', '1466,24,6529,4452'], // Arfadel
  ['11ad20552edcc7d12f68530ea21dbc4b1de7bc5d', '440,322,1680,1117'], // Bodomchi
]);

const productShots = new Set([
  'f316104dcfbc536c29bad815641b59d030c92fb6', // Sharqona
  'fe69c448105240fea980f4442c0f043929a25912', // Doctor Herbal
  '3be33b20470ba2839551ba9dcea66a7b9b0fffe8', // Doctor Fresh
]);

type CardSource = Pick<PortfolioProject,
  'slug' | 'title' | 'client' | 'category' | 'coverImage' | 'listCover' | 'galleryImages' | 'logoAnimation'
>;

function assetId(url: string) {
  return url?.match(/^https:\/\/cdn\.sanity\.io\/images\/h6ymmj0v\/production\/([a-f0-9]{40})-/)?.[1];
}

// Studio stores the focal point relative to the original image. The CDN
// applies the editor's crop first, so translate the focus into the new frame.
function studioCover(image: CardSource['listCover']) {
  if (!image || !/^image-[a-f0-9]+-\d+x\d+-(?:jpg|jpeg|png|webp|avif|gif)$/.test(image.asset?._ref ?? '')) return;
  const src = urlFor(image).width(1200).auto('format').url();
  const { hotspot, crop, contain, wide } = image;
  const offset = (value: number, from = 0, to = 0) => {
    const ratio = (value - from) / (1 - from - to);
    return Number.isFinite(ratio) ? Math.round(1000 * Math.min(1, Math.max(0, ratio))) / 10 : 50;
  };
  const position = !contain && hotspot
    ? `${offset(hotspot.x, crop?.left, crop?.right)}% ${offset(hotspot.y, crop?.top, crop?.bottom)}%`
    : undefined;
  return { src, position, contain, wide };
}

/** Keep galleries, evidence, long copy and SEO fields on the server. */
export function portfolioCard(project: CardSource) {
  const { slug, title, client, category, coverImage, galleryImages, logoAnimation } = project;
  const studio = studioCover(project.listCover);
  const pair = Object.hasOwn(galleryCovers, slug) ? galleryCovers[slug] : undefined;
  const alternate = pair && assetId(coverImage) === pair[0]
    ? galleryImages?.find((image) => assetId(image) === pair[1])
    : undefined;
  const src = studio?.src || alternate || coverImage || galleryImages?.[0] || '';
  const id = studio ? '' : assetId(src) ?? '';
  const crop = framing.get(id);
  const url = crop ? new URL(src) : null;
  if (url && crop && !url.searchParams.has('rect')) url.searchParams.set('rect', crop);
  const wide = id === '3f388459ff0a421bc3fd625bc0005c47dfee3a09' || // Fadak storefront
    id === 'd4ac4ab30e990e5b13239850a38692755e04703d' || // Agro-Bravo bus
    id === 'f46d1f5d8f4ab24bcb00edafd0176090e97aad8b'; // Mercato van
  return {
    slug,
    title: title || client,
    category,
    coverImage: url?.href || src,
    ...(studio?.position && { position: studio.position }),
    ...((studio?.wide || wide) && { wide: true }),
    ...((studio?.contain || productShots.has(id)) && { contain: true }),
    ...(id === '1c08d9cb98629a7b37791d989360a733a1fdb0cd' && { matte: true }),
    logoAnimation,
  };
}

export type PortfolioCard = ReturnType<typeof portfolioCard>;
