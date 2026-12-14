import type { FC } from 'react';
import Link from 'next/link';
import CertificateCard from '@/components/credentials/certificate-card';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { PATENT_CERTIFICATES } from '@/lib/patent-certificates';
import { fillPatentTokens } from '@/lib/patent-faq';
import { getServiceFact } from '@/lib/service-pages/localized-facts';

export type PatentPageCopy = {
  hero: { eyebrow: string; title: string; lead: string; note: string };
  pricesTitle: string;
  pricesLead: string;
  currency: string;
  durationLabel: string;
  includesLabel: string;
  whatIsTitle: string;
  whatIs: string[];
  isNotTitle: string;
  isNot: string[];
  processTitle: string;
  process: { title: string; desc: string; time?: string }[];
  certsTitle: string;
  certsLead: string;
  faqTitle: string;
  faqs: { q: string; a: string }[];
  cta: { calculator: string; prices: string; contact: string };
};

const STAGES = ['trademark-search', 'trademark-standard', 'trademark-express'] as const;

/**
 * Ru/en/zh uchun patent (tovar belgisi) sahifasi. Uzbekcha sahifa `ServiceLanding`
 * ishlatadi. Narx va muddat faqat `sales-content` dan, matndagi {belgilar} orqali.
 */
const PatentLocalized: FC<{ lang: Locale; copy: PatentPageCopy }> = ({ lang, copy }) => {
  const fill = (t: string) => fillPatentTokens(lang, t);
  const certs = PATENT_CERTIFICATES.filter((c) => c.logo);

  return (
    <div className="bg-white">
      <section className="px-5 pb-12 pt-28 sm:px-8 md:pt-36">
        <div className="mx-auto max-w-4xl">
          <p className="mb-4 text-xs font-medium uppercase tracking-widest text-[#2554FF]">{copy.hero.eyebrow}</p>
          <h1 className="text-4xl font-bold text-[#0A0B0E] sm:text-5xl">{copy.hero.title}</h1>
          <p className="mt-5 text-lg text-gray-700">{copy.hero.lead}</p>
          <p className="mt-3 text-sm text-gray-600">{fill(copy.hero.note)}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={getLocalizedPath(lang, '/xizmatlar/patent-kalkulyatori')}
              className="inline-flex min-h-[48px] items-center rounded-full bg-[#2554FF] px-7 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              {copy.cta.calculator}
            </Link>
            <Link
              href={getLocalizedPath(lang, '/aloqa')}
              className="inline-flex min-h-[48px] items-center rounded-full border border-[#0A0B0E] px-7 text-sm font-semibold text-[#0A0B0E] hover:bg-gray-50"
            >
              {copy.cta.contact}
            </Link>
          </div>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8" aria-labelledby="patent-prices">
        <div className="mx-auto max-w-4xl">
          <h2 id="patent-prices" className="text-3xl font-bold text-[#0A0B0E]">{copy.pricesTitle}</h2>
          <p className="mt-3 text-gray-700">{copy.pricesLead}</p>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {STAGES.map((id) => {
              const s = getServiceFact(lang, id);
              return (
                <article key={id} className="rounded-2xl border border-gray-200 p-6">
                  <h3 className="text-lg font-bold text-[#0A0B0E]">{s.name}</h3>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#0A0B0E]">
                    {s.price} {copy.currency}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    {copy.durationLabel}: {s.duration}
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#0A0B0E]">{copy.includesLabel}</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
                    {s.deliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8" aria-labelledby="patent-what">
        <div className="mx-auto max-w-4xl">
          <h2 id="patent-what" className="text-3xl font-bold text-[#0A0B0E]">{copy.whatIsTitle}</h2>
          {copy.whatIs.map((p) => (
            <p key={p} className="mt-4 text-gray-700">{p}</p>
          ))}
          <h3 className="mt-8 text-xl font-bold text-[#0A0B0E]">{copy.isNotTitle}</h3>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-gray-700">
            {copy.isNot.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8" aria-labelledby="patent-process">
        <div className="mx-auto max-w-4xl">
          <h2 id="patent-process" className="text-3xl font-bold text-[#0A0B0E]">{copy.processTitle}</h2>
          <ol className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
            {copy.process.map((step, i) => (
              <li key={step.title} className="flex gap-4 py-4">
                <span className="mt-0.5 w-6 shrink-0 text-sm font-semibold tabular-nums text-[#2554FF]">{i + 1}</span>
                <div>
                  <p className="font-semibold text-[#0A0B0E]">
                    {step.title}
                    {step.time ? <span className="ml-2 text-sm font-normal text-gray-600">· {fill(step.time)}</span> : null}
                  </p>
                  <p className="mt-1 text-gray-700">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-neutral-50 px-5 py-12 sm:px-8" aria-labelledby="patent-certs">
        <div className="mx-auto max-w-6xl">
          <h2 id="patent-certs" className="text-3xl font-bold text-[#0A0B0E]">{copy.certsTitle}</h2>
          <p className="mt-3 text-gray-700">{copy.certsLead}</p>
          <div className="mt-8 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {certs.map((cert) => (
              <CertificateCard key={cert.number} cert={cert} />
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8" aria-labelledby="patent-faq">
        <div className="mx-auto max-w-4xl">
          <h2 id="patent-faq" className="text-3xl font-bold text-[#0A0B0E]">{copy.faqTitle}</h2>
          <div className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
            {copy.faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="cursor-pointer list-none font-semibold text-[#0A0B0E]">{f.q}</summary>
                <p className="mt-2 text-gray-700">{fill(f.a)}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
            <Link href={getLocalizedPath(lang, '/xizmatlar/patent-kalkulyatori')} className="font-semibold text-[#2554FF] hover:text-[#1D4ED8]">
              {copy.cta.calculator}
            </Link>
            <Link href={getLocalizedPath(lang, '/narxlar#service-trademark-standard')} className="font-semibold text-[#2554FF] hover:text-[#1D4ED8]">
              {copy.cta.prices}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default PatentLocalized;
