'use client';

import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type PricingProps = {
  service: string;
  pricing: {
    title: string;
    eyebrow: string;
    recommended?: string;
    tiers: { name: string; price: string; features: string[] }[];
  };
  anchor: string;
  primaryCta: string;
  openContactModal: (name: string) => void;
};

export default function PricingSection({ service, pricing, primaryCta, anchor, openContactModal }: PricingProps) {
  return (
    <section id={anchor} className="scroll-mt-24 py-16 sm:py-20">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="text-center">
          <div className="mx-auto mb-4 inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-[11px] font-black uppercase tracking-normal text-brand-blue">
            {pricing.eyebrow}
          </div>
          <h2 className="text-balance text-3xl font-black tracking-normal text-[#0A0B0E] sm:text-5xl">{pricing.title}</h2>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {pricing.tiers.map((tier, index) => (
            <article
              key={tier.name}
              className={`flex min-h-[520px] flex-col rounded-2xl p-7 shadow-lg ${index === 1 ? 'bg-[#0A0B0E] text-white ring-4 ring-[#2554FF]/40' : 'border border-slate-200 bg-white text-slate-900'}`}
            >
              {index === 1 && pricing.recommended && (
                <div className="mb-4 text-center">
                  <span className="inline-flex rounded-full bg-[#2554FF] px-3 py-1 text-xs font-black text-[#0A0B0E]">
                    {pricing.recommended}
                  </span>
                </div>
              )}
              <h3 className={`text-center text-2xl font-black ${index === 1 ? 'text-white' : 'text-[#0A0B0E]'}`}>{tier.name}</h3>
              <p className={`mt-5 text-center text-4xl font-black ${index === 1 ? 'text-[#2554FF]' : 'text-[#0A0B0E]'}`}>
                {tier.price}
              </p>
              <ul className={`mt-7 flex-grow space-y-3 border-t pt-6 ${index === 1 ? 'border-blue-800' : 'border-slate-200'}`}>
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm font-bold leading-6">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#2554FF]" aria-hidden="true" />
                    <span className={index === 1 ? 'text-blue-100' : 'text-slate-600'}>{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                type="button"
                 onClick={() => openContactModal(`${service} — ${tier.name}`)}
                className={index === 1 ? 'mt-8 h-12 rounded-full bg-white text-[#0A0B0E] hover:bg-[#1D4ED8] hover:text-white' : 'mt-8 h-12 rounded-full bg-[#0A0B0E] text-white hover:bg-[#1D4ED8]'}
              >
                {primaryCta}
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
