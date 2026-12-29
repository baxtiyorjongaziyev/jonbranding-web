import type { ServicePageContent } from '@/components/service-landing/types';
import type { Locale } from '@/lib/i18n/locale';
import { buildServiceFaqs } from '@/components/service-landing/localized-service-facts';
import ruDictionary from '@/locales/ru.json';
import uzDictionary from '@/locales/uz.json';

import { publishLanding } from '../published';
import { BRANDBOOK_PAGE } from '../brandbook';
import { LOGO_PAGE } from '../logo';
import { NAMING_PAGE } from '../naming';
import { PACKAGING_PAGE } from '../packaging';
import { PATENT_PAGE } from '../patent';
import { VISUAL_IDENTITY_PAGE } from '../visual-identity';

import { BRANDBOOK_PAGE_RU } from '../ru/brandbook';
import { LOGO_PAGE_RU } from '../ru/logo';
import { NAMING_PAGE_RU } from '../ru/naming';
import { PACKAGING_PAGE_RU } from '../ru/packaging';
import { PATENT_PAGE_RU } from '../ru/patent';
import { VISUAL_IDENTITY_PAGE_RU } from '../ru/visual-identity';

import logoEn from './en/logo.json';
import brandbookEn from './en/brandbook.json';
import visualIdentityEn from './en/visual-identity.json';
import packagingEn from './en/packaging.json';
import namingEn from './en/naming.json';
import patentEn from './en/patent.json';

import logoZh from './zh/logo.json';
import brandbookZh from './zh/brandbook.json';
import visualIdentityZh from './zh/visual-identity.json';
import packagingZh from './zh/packaging.json';
import namingZh from './zh/naming.json';
import patentZh from './zh/patent.json';

export const SERVICE_PAGE_KEYS = ['logo', 'brandbook', 'visual-identity', 'packaging', 'naming', 'patent'] as const;
export type ServicePageKey = (typeof SERVICE_PAGE_KEYS)[number];

/**
 * Neyming sahifasida `buildServiceFaqs` dan qo'shilgan 2 savol ham
 * ko'rinadigan va JSON-LD kontentida bo'lishi kerak (uz manba bilan bir xil).
 */
function getUzNamingPage(): ServicePageContent {
  const extraFaqs = buildServiceFaqs('uz', 'naming', uzDictionary.namingPage.facts, uzDictionary.serviceFacts).slice(2, 4);
  return {
    ...NAMING_PAGE,
    faqs: [NAMING_PAGE.faqs[0], ...extraFaqs, ...NAMING_PAGE.faqs.slice(1)],
  };
}

function getRuNamingPage(): ServicePageContent {
  const extraFaqs = buildServiceFaqs('ru', 'naming', ruDictionary.namingPage.facts, ruDictionary.serviceFacts).slice(2, 4);
  return {
    ...NAMING_PAGE_RU,
    faqs: [NAMING_PAGE_RU.faqs[0], ...extraFaqs, ...NAMING_PAGE_RU.faqs.slice(1)],
  };
}

const UZ_PAGES: Record<ServicePageKey, ServicePageContent> = {
  logo: LOGO_PAGE,
  brandbook: BRANDBOOK_PAGE,
  'visual-identity': VISUAL_IDENTITY_PAGE,
  packaging: PACKAGING_PAGE,
  naming: getUzNamingPage(),
  patent: PATENT_PAGE,
};

const LOCALIZED_PAGES: Record<Exclude<Locale, 'uz'>, Record<ServicePageKey, ServicePageContent>> = {
  ru: {
    logo: LOGO_PAGE_RU,
    brandbook: BRANDBOOK_PAGE_RU,
    'visual-identity': VISUAL_IDENTITY_PAGE_RU,
    packaging: PACKAGING_PAGE_RU,
    naming: getRuNamingPage(),
    patent: PATENT_PAGE_RU,
  },
  en: {
    logo: logoEn as ServicePageContent,
    brandbook: brandbookEn as ServicePageContent,
    'visual-identity': visualIdentityEn as ServicePageContent,
    packaging: packagingEn as ServicePageContent,
    naming: namingEn as ServicePageContent,
    patent: patentEn as ServicePageContent,
  },
  zh: {
    logo: logoZh as ServicePageContent,
    brandbook: brandbookZh as ServicePageContent,
    'visual-identity': visualIdentityZh as ServicePageContent,
    packaging: packagingZh as ServicePageContent,
    naming: namingZh as ServicePageContent,
    patent: patentZh as ServicePageContent,
  },
};

const pages = new Map<string, ServicePageContent>();

/** Til bo'yicha xizmat sahifasi mazmuni. Noma'lum til — o'zbekcha (asosiy manba). */
export function getServicePage(lang: string, key: ServicePageKey): ServicePageContent {
  const locale = lang === 'ru' || lang === 'en' || lang === 'zh' ? lang : 'uz';
  const id = locale + '/' + key;
  const existing = pages.get(id);
  if (existing) return existing;
  const source = locale === 'uz' ? UZ_PAGES[key] : LOCALIZED_PAGES[locale][key];
  const content = publishLanding(source, key, locale);
  pages.set(id, content);
  return content;
}
