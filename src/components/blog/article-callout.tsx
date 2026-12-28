import type { FC } from 'react';
import { AlertTriangle, BookmarkCheck, Briefcase, Check, Lightbulb, ListChecks } from 'lucide-react';
import type { Locale } from '@/lib/i18n/locale';
import { calloutLabel, type CalloutKind } from '@/lib/blog-callouts';
import { cn } from '@/lib/utils';
import { InlineText } from './article-body';

export interface ArticleCalloutProps {
  kind: CalloutKind;
  title?: string;
  body?: string;
  items?: string[];
  lang?: Locale;
}

const STYLES: Record<CalloutKind, { box: string; iconWrap: string; title: string; Icon: typeof Lightbulb }> = {
  tip: {
    box: 'border-slate-200 bg-slate-50/70',
    iconWrap: 'bg-[#2554FF]/10 text-[#2554FF]',
    title: 'text-[#0A0B0E]',
    Icon: Lightbulb,
  },
  example: {
    box: 'border-slate-200 bg-white',
    iconWrap: 'bg-slate-900/5 text-[#0A0B0E]',
    title: 'text-[#0A0B0E]',
    Icon: Briefcase,
  },
  takeaway: {
    box: 'border-[#2554FF]/25 bg-[#2554FF]/[0.04]',
    iconWrap: 'bg-[#2554FF] text-white',
    title: 'text-[#0A0B0E]',
    Icon: BookmarkCheck,
  },
  checklist: {
    box: 'border-slate-200 bg-slate-50/70',
    iconWrap: 'bg-[#0A0B0E] text-white',
    title: 'text-[#0A0B0E]',
    Icon: ListChecks,
  },
  warning: {
    box: 'border-amber-200 bg-amber-50/60',
    iconWrap: 'bg-amber-600/10 text-amber-800',
    title: 'text-amber-950',
    Icon: AlertTriangle,
  },
};

export const ArticleCallout: FC<ArticleCalloutProps> = ({ kind, title, body, items, lang = 'uz' }) => {
  const style = STYLES[kind] ?? STYLES.tip;
  const Icon = style.Icon;
  const heading = title?.trim() || calloutLabel(kind, lang);

  return (
    <aside
      aria-label={heading}
      className={cn('not-prose my-8 rounded-2xl border p-5 sm:p-6', style.box)}
    >
      <div className="flex items-center gap-2.5">
        <span className={cn('inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', style.iconWrap)}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className={cn('text-sm font-semibold tracking-tight', style.title)}>{heading}</p>
      </div>

      {body && (
        <p className="mt-3 text-[15px] leading-relaxed text-slate-700">
          <InlineText text={body} />
        </p>
      )}

      {items && items.length > 0 && (
        <ul className="mt-3 space-y-2.5">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-slate-700">
              <span
                className="mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#2554FF]/10 text-[#2554FF]"
                aria-hidden="true"
              >
                <Check className="h-3 w-3" />
              </span>
              <span>
                <InlineText text={item} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
};
