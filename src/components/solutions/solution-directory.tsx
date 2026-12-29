import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { solutionLinks } from '@/lib/solutions/catalog';
import { cn } from '@/lib/utils';
import labels from '@/locales/solutions/ui.json';

export default function SolutionDirectory({ lang, compact = false }: { lang: Locale; compact?: boolean }) {
  const ui = labels[lang];
  return (
    <section className={cn('bg-white text-[var(--at-ink)]', !compact && 'px-5 py-14 sm:px-8 md:py-20')}>
      <div className={compact ? 'solution-links' : 'mx-auto grid max-w-6xl gap-8 md:grid-cols-[2fr_3fr]'}>
        <h2 className="max-w-sm text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          {ui.solutions}
        </h2>
        <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
          {[...solutionLinks(lang), { href: '/narxlar#packages', label: ui.compare }].map(({ href, label }) => (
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
