import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ArrowDown, Plus } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { publishedPortfolioSlug } from '@/lib/portfolio-aliases';
import { getSalesContent, type ServiceId } from '@/lib/sales-content';
import { priceNumber } from '@/lib/sales-content/quote';
import { getServiceFact } from '@/lib/service-pages/localized-facts';
import { solutionContent, solutionPath, type SolutionSlug } from '@/lib/solutions/catalog';
import { servicePrice } from '@/lib/solutions/price';
import { cn } from '@/lib/utils';
import ServiceJsonLd from '@/components/structured-data/service-json-ld';
import SolutionEnquiry from './solution-enquiry';

const servicePaths: Partial<Record<ServiceId, string>> = {
  naming: '/xizmatlar/neyming',
  logo: '/xizmatlar/logo-dizayni',
  'visual-identity': '/xizmatlar/firmenniy-stil',
  brandbook: '/xizmatlar/brandbook',
  packaging: '/xizmatlar/qadoq-dizayni',
};

const section = 'grid gap-10 border-t border-neutral-200 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16';
const heading = 'text-balance text-3xl font-semibold leading-[1.13] tracking-tight sm:text-4xl';
const textLink = 'inline-flex min-h-11 items-center gap-2 font-semibold text-[var(--at-accent)] hover:underline focus-visible:outline-offset-4';

export function publishedSolutionContent(lang: Locale, slug: SolutionSlug, publishedSlugs: ReadonlySet<string>) {
  const content = solutionContent(lang, slug);
  const { copy } = content;
  const projects = content.projects.flatMap((project, index) => {
    const target = publishedPortfolioSlug(project.slug, publishedSlugs);
    return target ? [{ ...project, slug: target, caption: copy.cases[index] }] : [];
  });
  // Some localized descriptions name both showcased brands.
  const description = projects.length === content.projects.length ? copy.description : copy.lead;
  return { ...content, projects, copy: { ...copy, description } };
}

export default function SolutionPage({ lang, slug, content }: {
  lang: Locale;
  slug: SolutionSlug;
  content: ReturnType<typeof publishedSolutionContent>;
}) {
  const { copy, ui, services, packageId, projects } = content;
  const local = (path: string) => getLocalizedPath(lang, path);
  const { packages, ui: sales } = getSalesContent(lang);
  const bundle = packages.find(p => p.id === packageId);
  const items = services.map(id => getServiceFact(lang, id));
  const separate = items.reduce((sum, item) => sum + priceNumber(item.price), 0);
  const enquiry = (
    <SolutionEnquiry lang={lang} slug={slug} title={copy.heading} label={copy.cta}
      serviceKeys={bundle ? services : [services[0]]} />
  );

  function example(index: 0 | 1) {
    const project = projects[index];
    if (!project) return null;
    return (
      <figure className="min-w-0">
        <Link href={local('/portfolio/' + project.slug)} className="group block focus-visible:outline-offset-4">
          <span className={cn('relative block overflow-hidden rounded-2xl bg-neutral-100',
            index === 0 ? 'aspect-[16/10] lg:aspect-[5/4]' : 'aspect-[4/3] lg:aspect-square')}>
            <Image src={project.image} alt={project.name} fill preload={index === 0}
              sizes="(min-width: 1250px) 560px, (min-width: 1024px) 46vw, 94vw"
              className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]" />
          </span>
          <span className="mt-3 flex min-h-11 items-center justify-between gap-3 text-lg font-semibold group-hover:underline">
            {project.name}<ArrowUpRight aria-hidden="true" className="size-5 shrink-0" />
          </span>
        </Link>
        <figcaption className="max-w-lg leading-relaxed text-neutral-600">{project.caption}</figcaption>
      </figure>
    );
  }

  return (
    <article className="bg-white px-5 text-[var(--at-ink)] sm:px-8">
      <ServiceJsonLd lang={lang} path={solutionPath(slug)} name={copy.heading}
        description={copy.description} faqs={copy.faqs} />
      <div className="mx-auto max-w-6xl">
        <header className={cn('grid items-center gap-10 pb-14 pt-24 sm:pb-20 sm:pt-32 lg:gap-16', projects[0] && 'lg:grid-cols-2')}>
          <div>
            <Link href={local('/xizmatlar')} className={textLink}>{sales.eyebrows.services}</Link>
            <h1 className="mt-3 text-balance text-[clamp(2.5rem,5.3vw,4.75rem)] font-semibold leading-[1.06] tracking-[-0.04em] [overflow-wrap:anywhere]">
              {copy.heading}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-600">{copy.lead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
              {enquiry}
              <a href="#prices" className={textLink}>{ui.viewPrice}<ArrowDown className="size-4" aria-hidden="true" /></a>
            </div>
          </div>
          {example(0)}
        </header>
        <section className={cn(section, 'items-center', !projects[1] && 'lg:grid-cols-1')}>
          <div className="lg:order-last">
            <h2 className={heading}>{copy.guideTitle}</h2>
            <ol className="mt-8 divide-y divide-neutral-200">
              {copy.steps.map((step, i) => (
                <li key={step.title} className="flex gap-5 py-5">
                  <span aria-hidden="true" className="pt-1 text-sm tabular-nums text-[var(--at-accent)]">0{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                    <p className="mt-1 leading-relaxed text-neutral-600">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            {slug === 'neyming-va-logotip' && (
              <Link href={local('/blog/dokonga-nom-tanlash')} className={textLink}>{ui.shop}</Link>
            )}
          </div>
          {example(1)}
        </section>
        <section id="prices" className={cn(section, 'scroll-mt-20')}>
          <div>
            <h2 className={heading}>{ui.prices}</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-neutral-600">{copy.priceIntro}</p>
            <Link href={local(bundle ? '/narxlar#packages' : '/narxlar#services')} className={cn(textLink, 'mt-3')}>
              {bundle ? ui.compare : ui.more}<ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div>
            <dl className="divide-y divide-neutral-200 border-y border-neutral-200">
              {items.map(item => (
                <div key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 py-3">
                  <dt>
                    <Link className={textLink} href={local(servicePaths[item.id] ?? '/narxlar#service-' + item.id)}>
                      {item.name}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                    </Link>
                    {item.duration && <p className="mb-2 text-sm text-neutral-600">{item.duration}</p>}
                  </dt>
                  <dd className="font-semibold tabular-nums">{servicePrice(lang, item)}</dd>
                </div>
              ))}
              {bundle && <>
                <div className="flex flex-wrap justify-between gap-x-5 gap-y-2 py-5">
                  <dt>{ui.separate}</dt>
                  <dd className="font-semibold tabular-nums">{separate.toLocaleString('en-US').replaceAll(',', ' ')} {sales.currency}</dd>
                </div>
                <div className="py-6">
                  <dt className="text-xl font-semibold">{bundle.name}</dt>
                  <dd>
                    <p className="mt-2 text-2xl font-semibold tabular-nums">{bundle.price} {sales.currency}</p>
                    <p className="mt-3 leading-relaxed text-neutral-600">{bundle.features.join(' · ')}</p>
                    <p className="mt-2 text-sm text-neutral-600">{sales.services.duration} · {bundle.duration}</p>
                  </dd>
                </div>
              </>}
            </dl>
          </div>
        </section>
        <section className={section}>
          <h2 className={heading}>{ui.questions}</h2>
          <div>
            {copy.faqs.map(({ q, a }) => (
              <details key={q} className="group border-b border-neutral-200">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-5 py-5 text-lg font-semibold focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden">
                  {q}<Plus aria-hidden="true" className="size-5 shrink-0 group-open:rotate-45 motion-safe:transition-transform" />
                </summary>
                <p className="pb-6 leading-relaxed text-neutral-600">{a}</p>
              </details>
            ))}
            <div className="mt-9">{enquiry}</div>
          </div>
        </section>
      </div>
    </article>
  );
}
