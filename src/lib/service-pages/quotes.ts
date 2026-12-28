import type { ServiceQuote } from '@/components/service-landing/types';
import {
  staticTestimonials,
  staticTestimonialsEn,
  staticTestimonialsRu,
  staticTestimonialsZh,
} from '@/lib/static-data';

const BY_LANG: Record<string, typeof staticTestimonials> = {
  uz: staticTestimonials,
  ru: staticTestimonialsRu,
  en: staticTestimonialsEn,
  zh: staticTestimonialsZh,
};

/** Tasdiqlangan mijoz sharhi (`static-data.ts`) — kompaniya nomining boshi bo'yicha. */
export function quoteFrom(company: string, lang = 'uz'): ServiceQuote | null {
  const index = staticTestimonials.findIndex((item) => item.company.startsWith(company) && item.quote);
  if (index < 0) return null;
  const source = BY_LANG[lang] ?? staticTestimonials;
  const t = source[index] ?? staticTestimonials[index];
  return t && t.quote ? { name: t.name, company: t.company, quote: t.quote } : null;
}
