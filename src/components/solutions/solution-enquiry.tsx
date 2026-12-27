'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowRight } from 'lucide-react';
import type { Locale } from '@/lib/i18n/locale';
import type { SolutionSlug } from '@/lib/solutions/catalog';
import type { ServiceId } from '@/lib/sales-content';

const LeadModal = dynamic(() => import('@/components/sales/lead-modal'));

type Props = {
  lang: Locale;
  slug: SolutionSlug;
  title: string;
  serviceKeys: ServiceId[];
  label: string;
};

export default function SolutionEnquiry({ lang, slug, title, serviceKeys, label }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog"
        className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[var(--at-accent)] px-6 py-3 text-center text-base font-semibold text-white hover:bg-[#1D4ED8] focus-visible:outline-offset-4">
        {label}
        <ArrowRight aria-hidden="true" className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
      </button>
      {open && <LeadModal open={open} onClose={() => setOpen(false)} lang={lang}
        source={`solution_${slug}`} presetService={title} projectScope={{ title, serviceKeys }} />}
    </>
  );
}
