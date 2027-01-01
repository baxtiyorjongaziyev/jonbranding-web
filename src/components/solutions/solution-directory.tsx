import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import type { solutionDirectory } from '@/lib/solutions/catalog';
import { cn } from '@/lib/utils';

type Props = Awaited<ReturnType<typeof solutionDirectory>> & { lang: Locale; compact?: boolean };

export default function SolutionDirectory({ lang, title, links, compact = false }: Props) {
  return (
    <section className={cn('bg-white text-[var(--at-ink)]', !compact && 'px-5 py-14 sm:px-8 md:py-20')}>
      <div className={compact ? 'solution-links' : 'mx-auto grid max-w-6xl gap-8 md:grid-cols-[2fr_3fr]'}>
        <h2 className="max-w-sm text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h2>
        <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={getLocalizedPath(lang, href)}
                className="group flex min-h-14 items-center justify-between gap-4 py-4 text-lg font-medium hover:underline focus-visible:outline-offset-4">
                {label}
                <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-[var(--at-accent)] motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
