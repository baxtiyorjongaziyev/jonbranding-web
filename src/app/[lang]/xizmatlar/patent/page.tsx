import type { Metadata } from 'next';
import TopicLinks from '@/components/sections/topic-links';
import PatentNameMagnet from '@/components/sections/patent-name-magnet';
import CertificateCard from '@/components/credentials/certificate-card';
import ServiceLanding from '@/components/service-landing/service-landing';
import ServiceJsonLd from '@/components/structured-data/service-json-ld';
import { getDictionary, type Locale } from '@/lib/dictionaries';
import { certificateStats } from '@/lib/patent-certificates';
import { getCertificates } from '@/lib/data/certificates';
import { getPageAlternates, pageTitle } from '@/lib/seo';
import { fillServiceTokens, getServiceFact } from '@/lib/service-pages/localized-facts';
import { priceNumber } from '@/lib/sales-content/quote';
import { EXPERT_CHECK_SERVICE } from '@/lib/sales-content';
import { getServicePage } from '@/lib/service-pages/i18n';

type Props = { params: Promise<{ lang: string }> };

const COPY: Record<
  Locale,
  {
    title: string;
    description: string;
    keywords: string;
    referencesEyebrow: string;
    referencesTitle: string;
    certificatesTitle: string;
  }
> = {
  uz: {
    title: 'Patent xizmati — patent markazida tovar belgisini ro‘yxatdan o‘tkazish',
    description:
      `Brend nomi va logotipini O‘zbekistonda tovar belgisi sifatida ro‘yxatdan o‘tkazish: tekshiruv ${EXPERT_CHECK_SERVICE.price} so‘mdan, oddiy ~7 oy yoki tezkor 20–40 kun. {certCount} ta guvohnoma olib berganmiz.`,
    keywords:
      'patent markazi, patent xizmati, patent olish, patent, tovar belgisi, intellektual mulk markazi, trademark, brendni ro‘yxatdan o‘tkazish, guvohnoma, Adliya vazirligi',
    referencesEyebrow: 'Ma’lumotnomalar',
    referencesTitle: 'Mijozlarimiz brendlari — guvohnoma bilan',
    certificatesTitle: 'Patent — tovar belgisini ro‘yxatdan o‘tkazish',
  },
  ru: {
    title: 'Патент — регистрация товарного знака в патентном центре',
    description:
      `Регистрация названия бренда и логотипа как товарного знака в Узбекистане: проверка от ${EXPERT_CHECK_SERVICE.price} сум, обычный порядок ~7 месяцев или ускоренный 20–40 дней. Мы получили {certCount} свидетельств.`,
    keywords:
      'патентный центр, патентная услуга, получить патент, патент, товарный знак, центр интеллектуальной собственности, trademark, регистрация бренда, свидетельство, Министерство юстиции',
    referencesEyebrow: 'Справки',
    referencesTitle: 'Бренды наших клиентов — со свидетельством',
    certificatesTitle: 'Патент — регистрация товарного знака',
  },
  en: {
    title: 'Patent — trademark registration at a patent center',
    description:
      `Register your brand name and logo as a trademark in Uzbekistan: search from ${EXPERT_CHECK_SERVICE.price} UZS, standard ~7 months or express 20–40 days. We have obtained {certCount} certificates.`,
    keywords:
      'patent center, patent service, get a patent, patent, trademark, intellectual property center, trademark, brand registration, certificate, Ministry of Justice',
    referencesEyebrow: 'References',
    referencesTitle: 'Our clients’ brands — with certificates',
    certificatesTitle: 'Patent — trademark registration',
  },
  zh: {
    title: '专利服务——在专利中心注册商标',
    description:
      `在乌兹别克斯坦将品牌名称和标志注册为商标：检索 ${EXPERT_CHECK_SERVICE.price} 苏姆起，普通程序约 7 个月，加急 20–40 天。我们已取得 {certCount} 份证书。`,
    keywords:
      '专利中心, 专利服务, 申请专利, 专利, 商标, 知识产权中心, trademark, 品牌注册, 证书, 司法部',
    referencesEyebrow: '证明摘要',
    referencesTitle: '我们客户的品牌——已获证书',
    certificatesTitle: '专利——商标注册',
  },
};

function toLocale(lang: string): Locale {
  return (['uz', 'ru', 'en', 'zh'] as const).includes(lang as Locale) ? (lang as Locale) : 'uz';
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  const locale = toLocale(lang);
  const copy = COPY[locale];
  const { count } = certificateStats(await getCertificates());
  return {
    title: pageTitle(copy.title),
    description: copy.description.replace('{certCount}', String(count)),
    keywords: copy.keywords,
    alternates: getPageAlternates(locale, '/xizmatlar/patent'),
  };
}

/** Ommaviy patent xizmati sahifasi — barcha tillarda yagona ServiceLanding shabloni. */
export default async function PatentPage(props: Props) {
  const { lang } = await props.params;
  const locale = toLocale(lang);
  const certificates = await getCertificates();
  const stats = certificateStats(certificates);
  const content = getServicePage(locale, 'patent', stats);
  const tiers = ['trademark-search', 'trademark-standard', 'trademark-express'] as const;
  const offers = tiers.map(id => {
    const item = getServiceFact(locale, id);
    return { name: item.name, priceValue: priceNumber(item.price) };
  });
  const dictionary = await getDictionary(locale);
  const copy = COPY[locale];
  const certs = certificates.filter((cert) => cert.logo);
  const description = fillServiceTokens(copy.description, locale, 'trademark-standard', dictionary.serviceFacts?.currency ?? '')
    .replace('{certCount}', String(stats.count));

  return (
    <>
      <ServiceJsonLd
        lang={locale}
        path="/xizmatlar/patent"
        name={content.serviceName}
        description={description}
        offers={offers}
        faqs={content.faqs}
        faqLang={locale}
      />
      <ServiceLanding content={content} copy={dictionary.serviceLanding} lang={locale}>
        <section id="certificates" className="scroll-mt-20 border-b border-neutral-200/80 bg-neutral-50 px-5 py-20 sm:px-8 md:py-28">
          <div className="mx-auto max-w-6xl">
            <p
              className="mb-4 text-[11px] font-medium uppercase text-blue-700"
              style={{ fontFamily: 'var(--font-mono), monospace', letterSpacing: '0.12em' }}
            >
              {copy.referencesEyebrow}
            </p>
            <h2
              className="max-w-3xl font-bold text-neutral-950"
              style={{ fontSize: 'clamp(28px, 4vw, 44px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}
            >
              {copy.referencesTitle}
            </h2>
            <div className="mt-12 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {certs.map((cert) => (
                <CertificateCard key={cert.number} cert={cert} lang={locale} />
              ))}
            </div>
          </div>
        </section>
        <PatentNameMagnet lang={locale} placement="patent" />
      </ServiceLanding>
      <TopicLinks lang={locale} topic="patent" />
    </>
  );
}
