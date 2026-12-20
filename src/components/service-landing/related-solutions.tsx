import type { FC } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getLocalizedPath, type Locale } from '@/lib/i18n/locale';
import { getServiceFact } from '@/lib/service-pages/localized-facts';
import { servicePrice } from '@/lib/solutions/price';
import uz from '@/locales/solutions/related/uz.json';
import ru from '@/locales/solutions/related/ru.json';
import en from '@/locales/solutions/related/en.json';
import zh from '@/locales/solutions/related/zh.json';

const copy = { uz, ru, en, zh };

const destinations = {
  shop: '/blog/dokonga-nom-tanlash',
  nameLogo: '/xizmatlar/neyming-va-logotip',
  identity: '/xizmatlar/logotip-va-brendbuk',
  logoPrice: '/narxlar#service-logo',
  cafe: '/xizmatlar/kafe-va-restoran-brendingi',
  food: '/xizmatlar/oziq-ovqat-qadoqlari',
  rashMilk: '/portfolio/rashmilk',
};

const options = {
  naming: ['shop', 'nameLogo'],
  logo: ['logoPrice', 'nameLogo', 'identity'],
  identity: ['cafe', 'identity'],
  brandbook: ['identity'],
  packaging: ['food', 'rashMilk'],
} as const;

const RelatedSolutions: FC<{ lang: Locale; topic: keyof typeof options }> = ({ lang, topic }) => {
  const dictionary = copy[lang];
  const { title, body } = dictionary[topic];
  // The English and Chinese service facts already include a direct price link.
  const showPriceLink = lang === 'uz' || lang === 'ru';

  return (
    <section aria-labelledby="related-solutions" className="border-b border-neutral-200 bg-white px-5 py-12 sm:px-8 md:py-16">
      <div className="mx-auto grid max-w-5xl gap-7 md:grid-cols-2 md:items-center md:gap-12">
        <div>
          <h2 id="related-solutions" className="text-balance text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            {title}
          </h2>
          <p className="mt-4 leading-relaxed text-neutral-600">{body}</p>
        </div>
        <div>
          {topic === 'packaging' && (
            <dl className="mb-4 space-y-3">
              {(['packaging', 'packaging-extra'] as const).map((id) => {
                const item = getServiceFact(lang, id);
                return (
                  <div key={id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <dt className="text-sm text-neutral-600">{item.name}</dt>
                    <dd className="font-semibold tabular-nums text-neutral-950">{servicePrice(lang, item)}</dd>
                  </div>
                );
              })}
            </dl>
          )}
          <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
            {options[topic].map((key) => {
              if (key === 'logoPrice' && !showPriceLink) return null;
              return (
                <li key={key}>
                  <Link
                    href={getLocalizedPath(lang, destinations[key])}
                    className="group flex min-h-12 items-center justify-between gap-4 py-3 font-semibold text-[var(--at-accent)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {dictionary.links[key]}
                    <ArrowRight aria-hidden="true" className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default RelatedSolutions;
