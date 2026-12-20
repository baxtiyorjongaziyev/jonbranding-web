import React from 'react';

export interface ServiceStepItem {
  title: string;
  description: string;
}

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServicePageTemplateData {
  badge?: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref?: string;
  deliverablesTitle?: string;
  deliverables?: string[];
  stepsTitle?: string;
  steps?: ServiceStepItem[];
  faqTitle?: string;
  faqs?: ServiceFaqItem[];
}

interface ServicePageTemplateProps {
  data: ServicePageTemplateData;
  extraSlot?: React.ReactNode;
}

export function ServicePageTemplate({ data, extraSlot }: ServicePageTemplateProps) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 sm:p-12">
        {data.badge ? (
          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            {data.badge}
          </span>
        ) : null}
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-5xl">
          {data.title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-neutral-600 dark:text-neutral-300 sm:text-lg">
          {data.subtitle}
        </p>
        <div className="mt-8">
          <a
            href={data.ctaHref || '#contact'}
            className="inline-flex items-center rounded-xl bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            {data.ctaLabel}
          </a>
        </div>
      </section>

      {/* Deliverables */}
      {data.deliverables && data.deliverables.length > 0 ? (
        <section className="mt-10 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 dark:border-neutral-800 dark:bg-neutral-900/50 sm:p-8">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
            {data.deliverablesTitle || 'Nimalar olasiz'}
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {data.deliverables.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-xl bg-white p-3 text-sm text-neutral-700 shadow-xs dark:bg-neutral-950 dark:text-neutral-200"
              >
                <span className="mt-0.5 text-emerald-600">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Process Steps */}
      {data.steps && data.steps.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
            {data.stepsTitle || 'Ish jarayoni'}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {data.steps.map((step, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  0{idx + 1}
                </div>
                <h3 className="mt-2 font-semibold text-neutral-900 dark:text-neutral-50">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Optional service-specific interactive slot */}
      {extraSlot ? <section className="mt-10">{extraSlot}</section> : null}

      {/* FAQ */}
      {data.faqs && data.faqs.length > 0 ? (
        <section className="mt-10 rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950 sm:p-8">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
            {data.faqTitle || 'Koʻp beriladigan savollar'}
          </h2>
          <div className="mt-4 divide-y divide-neutral-200 dark:divide-neutral-800">
            {data.faqs.map((faq, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0">
                <h3 className="font-medium text-neutral-900 dark:text-neutral-50">
                  {faq.question}
                </h3>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
