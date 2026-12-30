import { getSiteContacts } from '@/lib/site-contacts';
import type { Metadata } from 'next';
import { Locale } from '@/lib/dictionaries';
import { getLocalizedAbsoluteUrl, getLocaleAlternates } from '@/lib/i18n/locale';
import AloqaClient from './aloqa-client';
import { projectsLabel, yearsLabel } from '@/lib/company-facts';

const VALID_LOCALES: Locale[] = ['uz', 'ru', 'en', 'zh'];
const BASE_URL = 'https://www.jonbranding.uz';

const metaByLang = (phone: string): Record<Locale, { title: string; description: string }> => ({
  uz: {
    title: "Aloqa — Jon.Branding | Toshkent Brending Agentligi",
    description: `Jon.Branding bilan bog'laning: ${phone}, Telegram, Instagram. Online brifing, brend tashxisi va konsultatsiya. ${yearsLabel()} yillik tajriba, ${projectsLabel} loyiha.`,
  },
  ru: {
    title: 'Контакты — Jon.Branding | Брендинговое агентство Ташкент',
    description: `Свяжитесь с Jon.Branding — Телефон: ${phone}, Telegram, Instagram. Онлайн брифинг, бренд-диагностика и консультация. ${yearsLabel()} лет опыта, ${projectsLabel} проектов.`,
  },
  en: {
    title: 'Contact — Jon.Branding | Branding Agency Tashkent',
    description: `Contact Jon.Branding — Phone: ${phone}, Telegram, Instagram. Online briefing, brand audit and consultation. ${yearsLabel()} years of experience, ${projectsLabel} projects.`,
  },
  zh: {
    title: '联系我们 — Jon.Branding | 塔什干品牌机构',
    description: `联系 Jon.Branding — 电话：${phone}，Telegram，Instagram。提供在线简报、品牌诊断和咨询。${yearsLabel()}年经验，${projectsLabel}项目。`,
  },
});

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const safeLang = VALID_LOCALES.includes(lang as Locale) ? (lang as Locale) : 'uz';
  const m = metaByLang((await getSiteContacts()).phoneDisplay)[safeLang];
  return {
    // Sarlavhada brend bor — shablon uni ikkinchi marta qo'shmasin.
    title: { absolute: m.title },
    description: m.description,
    openGraph: {
      title: m.title,
      description: m.description,
      url: getLocalizedAbsoluteUrl(BASE_URL, safeLang, '/aloqa'),
      images: [{ url: '/images/cms/og-image-v2.jpeg', width: 1200, height: 630 }],
    },
    alternates: {
      canonical: getLocalizedAbsoluteUrl(BASE_URL, safeLang, '/aloqa'),
      languages: getLocaleAlternates(BASE_URL, '/aloqa'),
    },
  };
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const safeLang = VALID_LOCALES.includes(lang as Locale) ? (lang as Locale) : 'uz';
  return <AloqaClient lang={safeLang} contacts={await getSiteContacts()} />;
}
