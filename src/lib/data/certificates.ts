import { cache } from 'react';
import { SANITY_TAGS, sanityFetch, urlFor } from '@/sanity/lib/client';
import { PATENT_CERTIFICATES, type PatentCertificate } from '@/lib/patent-certificates';
import { logger } from '@/lib/logger';

const QUERY = `*[_type == "certificate"] | order(coalesce(order, 999) asc, registered asc){
  number, brand, owner, application, filed, registered, classes, industry, logo
}`;

type Row = Partial<Omit<PatentCertificate, 'logo'>> & { logo?: { asset?: { _ref?: string } } | null };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const REPO_LOGOS = new Map(PATENT_CERTIFICATES.map((cert) => [cert.number, cert.logo]));

function toCertificate(row: Row): PatentCertificate | null {
  const { number, brand, owner, application, filed, registered, classes, industry } = row;
  if (!number || !brand || !owner || !application || !industry) return null;
  if (!filed || !registered || !ISO_DATE.test(filed) || !ISO_DATE.test(registered)) return null;
  if (!Array.isArray(classes) || !classes.length) return null;
  const logo = row.logo?.asset?._ref
    ? urlFor(row.logo).width(800).fit('max').auto('format').url()
    : REPO_LOGOS.get(number) ?? null;
  return { number, brand, owner, application, filed, registered, classes, industry, logo };
}

/** Studio'da guvohnoma bo'lsa — faqat o'sha ro'yxat; bo'sh bo'lsa — repo zaxirasi. */
export function mergeCertificates(rows: Row[] | null): PatentCertificate[] {
  const byNumber = new Map<string, PatentCertificate>();
  for (const row of rows ?? []) {
    const cert = toCertificate(row);
    if (cert && !byNumber.has(cert.number)) byNumber.set(cert.number, cert);
  }
  return byNumber.size ? [...byNumber.values()] : PATENT_CERTIFICATES;
}

export const getCertificates = cache(async (): Promise<PatentCertificate[]> => {
  try {
    return mergeCertificates(await sanityFetch<Row[]>(QUERY, {}, { tags: [SANITY_TAGS.all, SANITY_TAGS.certificates] }));
  } catch (error) {
    logger.warn('[certificates] Sanity certificate o\'qilmadi, zaxira ishlatiladi', { error: String(error) });
    return PATENT_CERTIFICATES;
  }
});
