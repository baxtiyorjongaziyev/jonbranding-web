import type { FC } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getSalesContent } from '@/lib/sales-content';
import type { ServiceId } from '@/lib/sales-content/types';

type Props = {
  lang: string;
  dictionary?: { eyebrow: string; title: string; link: string };
};

export type PriceStripItem = { key: string; name: string; price: string; duration?: string; anchor: string };

const SERVICES: ServiceId[] = ['logo', 'visual-identity', 'packaging'];

const priceValue = (price: string) => Number(price.replace(/\D/g, '')) || Number.POSITIVE_INFINITY;

/**
 * Bosh sahifadagi narx qatori uchun ma'lumot — faqat `sales-content`dan, qo'lda yozilmaydi
 * (CLAUDE.md: narxlar yagona manbada). Paket nomi har tilda boshqacha, shuning uchun
 * eng arzon paket narx bo'yicha tanlanadi.
 */
export function getPriceStripItems(lang: string): PriceStripItem[] {
  const content = getSalesContent(lang);
  const services = content.serviceGroups.flatMap((group) => group.items);
  const items: PriceStripItem[] = SERVICES.flatMap((id) => {
    const service = services.find((s) => s.id === id);
    return service
      ? [{ key: id, name: service.name, price: service.price, duration: service.duration, anchor: `service-${id}` }]
      : [];
  });
  const entry = [...content.packages].sort((a, b) => priceValue(a.price) - priceValue(b.price))[0];
  if (entry) {
    const suffix = content.ui.modal.packageSuffix;
    items.push({
      key: 'package',
      name: lang === 'zh' ? `${entry.name}${suffix}` : `${entry.name} ${suffix}`,
      price: entry.price,
      duration: entry.duration,
      anchor: 'offer-' + entry.id,
    });
  }
  return items;
}

/**
 * "Narxlarimiz ochiq" — raqobatchilardan farq, lekin bosh sahifada narx umuman
 * ko'rinmas edi (docs/audits/2026-11-07-konversiya-audit.md, K-4).
 */
const AtPriceStrip: FC<Props> = ({ lang, dictionary }) => {
  if (!dictionary) return null;
  const items = getPriceStripItems(lang);
  if (items.length === 0) return null;
  const currency = getSalesContent(lang).ui.currency;
  const pricesHref = lang === 'uz' ? '/narxlar' : `/${lang}/narxlar`;

  return (
    <section
      aria-labelledby="price-strip-title"
      data-price-strip=""
      className="py-10 md:py-14"
    >
      <div className="max-w-[1320px] mx-auto px-5 md:px-8">
        <div className="work-heading mb-5 md:mb-8">
          <h2 id="price-strip-title">{dictionary.title}</h2>
          <Link
            href={pricesHref}
            className="home-work-link"
          >
            {dictionary.link}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ul className="home-prices grid grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.key}>
              <Link
                href={`${pricesHref}#${item.anchor}`}
                className="flex h-full flex-col items-start justify-between gap-5 bg-white p-3 hover:bg-[var(--at-bg-2)] sm:p-6"
              >
                <span className="text-sm font-semibold leading-snug text-[var(--at-ink)]">{item.name}</span>
                <span>
                  <span className="block text-base sm:text-2xl font-semibold tabular-nums text-[var(--at-ink)]">
                    {item.price} <span className="text-xs md:text-sm font-medium text-[var(--at-muted)]">{currency}</span>
                  </span>
                  {item.duration && (
                    <span className="mt-1 block text-sm text-[var(--at-ink-2)]">
                      {item.duration}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default AtPriceStrip;
