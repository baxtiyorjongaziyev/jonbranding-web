import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { locales, type Locale } from '@/lib/i18n/locale';
import { getPageAlternates, pageTitle } from '@/lib/seo';
import { solutionContent, solutionPath, solutionSlugs, type SolutionSlug } from '@/lib/solutions/catalog';
import SolutionPage from '@/components/solutions/solution-page';

type Props = { params: Promise<{ lang: Locale; solution: SolutionSlug }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return solutionSlugs.map(solution => ({ solution }));
}

async function resolveParams(params: Props['params']) {
  const { lang, solution } = await params;
  if (!locales.includes(lang) || !solutionSlugs.includes(solution)) notFound();
  return { lang, solution };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, solution } = await resolveParams(params);
  const { copy, projects } = await solutionContent(lang, solution);
  const alternates = getPageAlternates(lang, solutionPath(solution));
  const image = projects[0].image + '?w=1200&h=630&fit=crop&fm=jpg';
  return {
    title: pageTitle(copy.title),
    description: copy.description,
    alternates,
    openGraph: {
      type: 'website', title: copy.title, description: copy.description, url: alternates.canonical,
      siteName: 'Jon.Branding', images: [{ url: image, width: 1200, height: 630, alt: projects[0].name }],
    },
    twitter: { card: 'summary_large_image', title: copy.title, description: copy.description, images: [image] },
  };
}

export default async function Page({ params }: Props) {
  const { lang, solution } = await resolveParams(params);
  return <SolutionPage lang={lang} slug={solution} content={await solutionContent(lang, solution)} />;
}
