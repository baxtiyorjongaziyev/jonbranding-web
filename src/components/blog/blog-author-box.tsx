import type { FC } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';

export interface BlogAuthorCopy {
  author: string;
  authorRole: string;
  authorBio: string;
  authorAboutLink: string;
}

interface BlogAuthorBoxProps {
  lang: Locale;
  authorName?: string | null;
  copy: BlogAuthorCopy;
}

const FOUNDER_NAME = 'Baxtiyorjon Gaziyev';

export const BlogAuthorBox: FC<BlogAuthorBoxProps> = ({ lang, authorName, copy }) => {
  const displayName =
    !authorName || /jon[.\s]?branding/i.test(authorName) ? FOUNDER_NAME : authorName;
  const isFounder = displayName === FOUNDER_NAME || /baxtiyorjon/i.test(displayName);
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <aside
      aria-labelledby="blog-author-name"
      className="mt-12 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-7"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {isFounder ? (
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white sm:h-[72px] sm:w-[72px]">
            <Image
              src="/images/team/baxtiyorjon.webp"
              alt={displayName}
              fill
              sizes="72px"
              className="object-cover object-top"
            />
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-base font-bold text-[#0A0B0E] sm:h-[72px] sm:w-[72px]"
          >
            {initials || 'JB'}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h2 id="blog-author-name" className="text-lg font-bold tracking-tight text-[#0A0B0E]">
              {displayName}
            </h2>
            <span className="text-sm font-medium text-[#2554FF]">{copy.authorRole}</span>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            {copy.authorBio}
          </p>

          <Link
            href={getLocalizedPath(lang, '/haqimizda')}
            rel="author"
            className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0A0B0E] underline decoration-slate-300 underline-offset-4 transition-colors duration-150 hover:text-[#2554FF] hover:decoration-[#2554FF]"
          >
            <span>{copy.authorAboutLink}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </aside>
  );
};
