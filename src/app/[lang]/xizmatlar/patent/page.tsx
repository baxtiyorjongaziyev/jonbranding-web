import type { Metadata } from 'next';
import CertificateCard from '@/components/credentials/certificate-card';
import ServiceLanding from '@/components/service-landing/service-landing';
import ServiceJsonLd from '@/components/structured-data/service-json-ld';
import { getDictionary, Locale } from '@/lib/dictionaries';
import PatentLocalized from '@/components/service-landing/patent-localized';
import { fillPatentTokens, patentFaqs } from '@/lib/patent-faq';
import { PATENT_CERTIFICATES } from '@/lib/patent-certificates';
import { getPageAlternates, pageTitle } from '@/lib/seo';
import { PATENT_PAGE } from '@/lib/service-pages/patent';

type Props = { params: Promise<{ lang: string }> };

const toLocale = (lang: string): Locale => ((['uz', 'ru', 'en', 'zh'] as const).includes(lang as Locale) ? (lang as Locale) : 'uz');

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  const safeLang = toLocale(lang);
  // Title/description/keywords lug'atda (4 til); narx va muddat {belgilar} orqali manbadan.
  const meta = (await getDictionary(safeLang)).patentPage.metadata;
  return {
    title: pageTitle(fillPatentTokens(safeLang, meta.title)),
    description: fillPatentTokens(safeLang, meta.description),
    keywords: fillPatentTokens(safeLang, meta.keywords),
    alternates: await getPageAlternates(safeLang, '/xizmatlar/patent'),
  };
}

/** Patent xizmati sahifasi: uz — to'liq `ServiceLanding`, ru/en/zh — `PatentLocalized` (matn lug'atda). */
export default async function PatentPage(props: Props) {
  const { lang } = await props.params;
  const safeLang = toLocale(lang);
  const dictionary = await getDictionary(safeLang);
  const description = fillPatentTokens(safeLang, dictionary.patentPage.metadata.description);

  if (safeLang !== 'uz') {
    const copy = dictionary.patentPage;
    return (
      <>
        <ServiceJsonLd
          lang={safeLang}
          path="/xizmatlar/patent"
          name={fillPatentTokens(safeLang, copy.metadata.title)}
          description={description}
          priceValue={PATENT_PAGE.priceValue}
          faqs={patentFaqs(safeLang, copy.faqs)}
          faqLang={safeLang}
        />
        <PatentLocalized lang={safeLang} copy={copy} />
      </>
    );
  }

  const certs = PATENT_CERTIFICATES.filter((cert) => cert.logo);

  return (
    <>
      <ServiceJsonLd lang="uz" path="/xizmatlar/patent" name="Patent — tovar belgisini ro‘yxatdan o‘tkazish" description={description} priceValue={PATENT_PAGE.priceValue} faqs={PATENT_PAGE.faqs} />
      <ServiceLanding content={PATENT_PAGE}>
        <section className="border-b border-neutral-200/80 bg-neutral-50 px-5 py-20 sm:px-8 md:py-28">
          <div className="mx-auto max-w-6xl">
            <p className="mb-4 text-[11px] font-medium uppercase text-blue-700" style={{ fontFamily: 'var(--font-mono), monospace', letterSpacing: '0.12em' }}>
              Ma’lumotnomalar
            </p>
            <h2 className="max-w-3xl font-bold text-neutral-950" style={{ fontSize: 'clamp(28px, 4vw, 44px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
              Mijozlarimiz brendlari — guvohnoma bilan
            </h2>
            <div className="mt-12 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {certs.map((cert) => (
                <CertificateCard key={cert.number} cert={cert} />
              ))}
            </div>
          </div>
        </section>
      </ServiceLanding>
    </>
  );
}
