'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useSalesFlow } from '@/components/website-text';
import { cn } from '@/lib/utils';

export default function AtProcess({ lang = 'uz' }: { lang?: string }) {
  const l = useSalesFlow(lang).process;
  const [open, setOpen] = useState<string | null>(l.steps[0]?.n ?? null);

  return (
    <section id="process" tabIndex={-1} aria-labelledby="home-process-heading">
      <h2 id="home-process-heading" className="home-heading">{l.sectionLabel}</h2>
      {l.steps.map((step) => (
        <div key={step.n} className="process-step">
          <h3>
            <button
              type="button"
              className="flex min-h-11 w-full items-center gap-3 py-5 text-left sm:gap-5"
              onClick={() => setOpen(open === step.n ? null : step.n)}
              aria-expanded={open === step.n}
              aria-controls={`process-panel-${step.n}`}
            >
              <span className="text-sm tabular-nums text-[var(--at-accent)]" aria-hidden="true">{step.n}</span>
              <span className="flex-1 text-lg font-semibold leading-tight">
                {step.title}
                <span className="mt-1 block text-sm font-normal text-[var(--at-ink-2)]">{step.summary}</span>
              </span>
              {step.dur && <span className="hidden text-sm text-[var(--at-ink-2)] sm:inline">{step.dur}</span>}
              <Plus
                size={19}
                className={cn('motion-safe:transition-transform', open === step.n && 'rotate-45')}
                aria-hidden="true"
              />
            </button>
          </h3>
          <div
            id={`process-panel-${step.n}`}
            className="space-y-3 pb-5 pl-7 text-[15px] leading-relaxed text-[var(--at-ink-2)] sm:pl-9"
            hidden={open !== step.n}
          >
            <p>{step.detail}</p>
            <p><strong className="font-semibold text-[var(--at-ink)]">{l.exampleLabel}</strong> {step.example}</p>
            {step.dur && <p className="sm:hidden">{step.dur}</p>}
          </div>
        </div>
      ))}
    </section>
  );
}
