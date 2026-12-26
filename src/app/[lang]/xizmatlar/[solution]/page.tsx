import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { locales, type Locale } from '@/lib/i18n/locale';
import { getPageAlternates, pageTitle } from '@/lib/seo';
import { fetchAllPortfolioSlugs } from '@/lib/data/portfolio';
import { solutionPath, solutionSlugs, type SolutionSlug } from '@/lib/solutions/catalog';
import SolutionPage, { publishedSolutionContent } from '@/components/solutions/solution-page';

type Props = { params: Promise<{ lang: Locale; solution: SolutionSlug }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return solutionSlugs.map(solution => ({ solution }));
}

async function resolveSolution(params: Props['params']) {
  const { lang, solution } = await params;
  if (!locales.includes(lang) || !solutionSlugs.includes(solution)) notFound();
  const slugs = new Set(await fetchAllPortfolioSlugs());
  return { lang, solution, content: publishedSolutionContent(lang, solution, slugs) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, solution, content: { copy, projects } } = await resolveSolution(params);
  const alternates = getPageAlternates(lang, solutionPath(solution));
  const image = projects[0] ? projects[0].image + '?w=1200&h=630&fit=crop&fm=jpg' : '/images/cms/og-image.jpeg';
  return {
    title: pageTitle(copy.title),
    description: copy.description,
    alternates,
    openGraph: {
      type: 'website', title: copy.title, description: copy.description, url: alternates.canonical,
      siteName: 'Jon.Branding', images: [{ url: image, width: 1200, height: 630, alt: projects[0]?.name ?? copy.heading }],
    },
    twitter: { card: 'summary_large_image', title: copy.title, description: copy.description, images: [image] },
  };
}

export default async function Page({ params }: Props) {
  const { lang, solution, content } = await resolveSolution(params);
  return <SolutionPage lang={lang} slug={solution} content={content} />;
}
