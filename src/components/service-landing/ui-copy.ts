import UZ from '@/locales/service-landing/uz.json';
import RU from '@/locales/service-landing/ru.json';
import EN from '@/locales/service-landing/en.json';
import ZH from '@/locales/service-landing/zh.json';

export type ServiceLang = 'uz' | 'ru' | 'en' | 'zh';

export type ServiceLeadFormCopy = {
  header: string;
  namePlaceholder: string;
  phonePlaceholder: string;
  companyPlaceholder: string;
  commentPlaceholder: string;
  submit: string;
  sending: string;
  footnote: string;
  nameError: string;
  phoneError: string;
  submitError: string;
  doneTitle: string;
  doneDesc: string;
  summaryService: string;
  summaryCompany: string;
  summaryComment: string;
};

export type ServiceLandingCopy = {
  currency: string;
  worksLabel: string;
  priceLabel: string;
  durationLabel: string;
  formatLabel: string;
  viewContents: string;
  problem: string;
  aboutService: string;
  notIncluded: string;
  whatYouGet: string;
  results: string;
  process: string;
  fit: string;
  notFit: string;
  guarantees: string;
  nextStep: string;
  oftenTogether: string;
  faqEyebrow: string;
  faqTitle: string;
  serviceValue: string;
  lead: ServiceLeadFormCopy;
};

const COPY: Record<ServiceLang, ServiceLandingCopy> = { uz: UZ, ru: RU, en: EN, zh: ZH };

export function getServiceLandingCopy(lang?: string): ServiceLandingCopy {
  return COPY[(lang as ServiceLang) in COPY ? (lang as ServiceLang) : 'uz'] ?? UZ;
}

export function formatServicePrice(price: string, priceFrom: boolean | undefined, lang?: string): string {
  const locale: ServiceLang = (lang as ServiceLang) in COPY ? (lang as ServiceLang) : 'uz';
  if (locale === 'ru') return `${priceFrom ? 'от ' : ''}${price.trim()} ${COPY.ru.currency}`;
  if (locale === 'en') return `${priceFrom ? 'from ' : ''}${price.trim()} ${COPY.en.currency}`;
  if (locale === 'zh') return `${price.trim()} ${COPY.zh.currency}${priceFrom ? '起' : ''}`;
  return `${price.trim()} ${COPY.uz.currency}${priceFrom ? 'dan' : ''}`;
}
