import type { Metadata } from 'next';
import TopicLinks from '@/components/sections/topic-links';
import PatentNameMagnet from '@/components/sections/patent-name-magnet';
import CertificateCard from '@/components/credentials/certificate-card';
import ServiceLanding from '@/components/service-landing/service-landing';
import ServiceJsonLd from '@/components/structured-data/service-json-ld';
import { Locale } from '@/lib/dictionaries';
import { PATENT_CERTIFICATES } from '@/lib/patent-certificates';
import { getPageAlternates, pageTitle } from '@/lib/seo';
import { PATENT_PAGE } from '@/lib/service-pages/patent';
import { PATENT_PAGE_RU } from '@/lib/service-pages/ru/patent';

type Props = { params: Promise<{ lang: string }> };

const DESCRIPTION =
  'Brend nomi va logotipini O‘zbekistonda tovar belgisi sifatida ro‘yxatdan o‘tkazish: tekshiruv 880 000 so‘mdan, oddiy ~7 oy yoki tezkor 20–40 kun. 15 ta guvohnoma olib berganmiz.';

const DESCRIPTION_RU = 'Регистрация названия и логотипа как товарного знака в Узбекистане. Проверка от 880 000 сум, обычный срок — около 7 месяцев, ускоренный — 20–40 дней. Получили 15 свидетельств для клиентов.';

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang } = await props.params;
  const safeLang: Locale = (['uz', 'ru', 'en', 'zh'] as const).includes(lang as Locale) ? (lang as Locale) : 'uz';
  return {
    title: safeLang === 'ru' ? pageTitle('Регистрация товарного знака в Узбекистане') : pageTitle('Patent xizmati — patent markazida tovar belgisini ro‘yxatdan o‘tkazish'),
    description: safeLang === 'ru' ? DESCRIPTION_RU : DESCRIPTION,
    keywords: safeLang === 'ru' ? 'регистрация товарного знака, проверка названия, регистрация логотипа, товарный знак, Узбекистан' : 'patent markazi, patent xizmati, patent olish, patent, tovar belgisi, intellektual mulk markazi, trademark, brendni ro‘yxatdan o‘tkazish, guvohnoma, Adliya vazirligi',
    alternates: await getPageAlternates(safeLang, '/xizmatlar/patent'),
  };
}

/** Ommaviy patent xizmati sahifasi. Ruscha versiya o‘zbekcha bilan bitta tuzilmada. */
export default async function PatentPage(props: Props) {
  const { lang } = await props.params;
  const safeLang: Locale = (['uz', 'ru', 'en', 'zh'] as const).includes(lang as Locale) ? (lang as Locale) : 'uz';
  const ru = lang === 'ru';
  const content = ru ? PATENT_PAGE_RU : PATENT_PAGE;
  const certs = PATENT_CERTIFICATES.filter((cert) => cert.logo);

  return (
    <>
      <ServiceJsonLd lang={lang as Locale} path="/xizmatlar/patent" name={ru ? 'Регистрация товарного знака' : 'Patent: tovar belgisini ro‘yxatdan o‘tkazish'} description={ru ? DESCRIPTION_RU : DESCRIPTION} faqs={content.faqs} faqLang={ru ? 'ru' : 'uz'} />
      <ServiceLanding content={content} lang={ru ? 'ru' : 'uz'}>
        <section id="certificates" className="scroll-mt-20 border-b border-neutral-200/80 bg-neutral-50 px-5 py-20 sm:px-8 md:py-28">
          <div className="mx-auto max-w-6xl">
            <p className="mb-4 text-[11px] font-medium uppercase text-blue-700" style={{ fontFamily: 'var(--font-mono), monospace', letterSpacing: '0.12em' }}>
              {ru ? 'Свидетельства' : 'Ma’lumotnomalar'}
            </p>
            <h2 className="max-w-3xl font-bold text-neutral-950" style={{ fontSize: 'clamp(28px, 4vw, 44px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
              {ru ? 'Зарегистрированные бренды наших клиентов' : 'Mijozlarimiz brendlari — guvohnoma bilan'}
            </h2>
            <div className="mt-12 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {certs.map((cert) => (
                <CertificateCard key={cert.number} cert={cert} lang={ru ? 'ru' : 'uz'} />
              ))}
            </div>
          </div>
        </section>
        <PatentNameMagnet lang={safeLang} placement="patent" />
      </ServiceLanding>
      <TopicLinks lang={lang} topic="patent" />
    </>
  );
}
