import { ALL_SERVICES, getSalesContent, type ServiceId } from '@/lib/sales-content';
import { staticTestimonials, staticTestimonialsRu } from '@/lib/static-data';
import type { ServiceQuote } from '@/components/service-landing/types';

export const russianSales = getSalesContent('ru');

export function russianService(id: ServiceId) {
  const canonical = ALL_SERVICES.find((item) => item.id === id)!;
  const localized = russianSales.serviceGroups.flatMap((group) => group.items).find((item) => item.id === id)!;
  return { ...localized, price: canonical.price };
}

export function russianQuotes(...companies: string[]): ServiceQuote[] {
  return companies.flatMap((company) => {
    const source = staticTestimonials.find((item) => item.company.startsWith(company) && item.quote);
    if (!source) return [];
    const companyMatch = staticTestimonialsRu.find((item) => item.company.includes(company));
    const mediaMatch = source.videoUrl ? staticTestimonialsRu.find((item) => item.videoUrl === source.videoUrl) : undefined;
    const translated = companyMatch || mediaMatch;
    const quote = translated?.quote || (company === 'Den Aroma'
      ? 'Основатель Den Aroma рассказал о доверии к бренду и результатах после его обновления.'
      : '');
    return translated && quote ? [{ name: translated.name, company: translated.company, quote }] : [];
  });
}
