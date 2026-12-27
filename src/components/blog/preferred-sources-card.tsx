import Script from 'next/script';
import { ArrowUpRight, Rss } from 'lucide-react';
import type { Locale } from '@/lib/i18n/locale';

export const PREFERRED_SOURCES_URL = 'https://www.google.com/preferences/source?q=jonbranding.uz';

export interface PreferredSourcesCopy {
  preferredTitle: string;
  preferredDesc: string;
  preferredAction: string;
  rssLabel: string;
}

interface PreferredSourcesCardProps {
  lang: Locale;
  copy: PreferredSourcesCopy;
}

export function PreferredSourcesCard({ lang, copy }: PreferredSourcesCardProps) {
  return (
    <aside
      aria-labelledby="preferred-sources-heading"
      className="mt-12 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] p-5 sm:p-6"
    >
      <Script
        id="google-preferred-sources-sdk"
        src="https://news.google.com/swg/js/v1/publisher.js"
        strategy="lazyOnload"
      />

      <div className="flex flex-col gap-4">
        <div className="max-w-2xl">
          <h2
            id="preferred-sources-heading"
            className="text-base font-semibold tracking-tight text-[#0A0B0E] sm:text-lg [text-wrap:balance]"
          >
            {copy.preferredTitle}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563] [text-wrap:pretty]">
            {copy.preferredDesc}
          </p>
        </div>

        <div data-preferred-sources-actions="" className="relative flex flex-wrap items-center gap-2.5">
          <div data-google-sdk-slot="" className="inline-flex items-center">
            <div
              {...{
                'google-add-preferred-source-btn': '',
                'data-lang': lang,
              }}
            />
          </div>

          <a
            data-preferred-fallback=""
            href={PREFERRED_SOURCES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#0A0B0E]/15 bg-white px-4 py-2 text-sm font-medium text-[#0A0B0E] transition-colors duration-150 hover:border-[#2554FF] hover:text-[#2554FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2554FF] focus-visible:ring-offset-2"
          >
            <span>{copy.preferredAction}</span>
            <ArrowUpRight className="h-4 w-4 text-[#2554FF]" aria-hidden="true" />
          </a>

          <a
            href={`/feed.xml?lang=${lang}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-medium text-[#4B5563] transition-colors duration-150 hover:border-[#2554FF] hover:text-[#0A0B0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2554FF] focus-visible:ring-offset-2"
          >
            <Rss className="h-4 w-4 text-[#2554FF]" aria-hidden="true" />
            <span>{copy.rssLabel}</span>
          </a>
        </div>
      </div>
    </aside>
  );
}
