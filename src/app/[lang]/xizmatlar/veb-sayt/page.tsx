import { getDictionary, type Locale } from '@/lib/dictionaries';
import { getLocalizedAbsoluteUrl, getLocaleAlternates } from '@/lib/i18n/locale';
import Request from './request';

type Props = { params: Promise<{ lang: Locale }> };
const path = '/xizmatlar/veb-sayt';
const base = 'https://www.jonbranding.uz';

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  const { websiteDevelopment: copy } = await getDictionary(lang);
  return {
    title: copy.title,
    description: copy.description,
    alternates: { canonical: getLocalizedAbsoluteUrl(base, lang, path), languages: getLocaleAlternates(base, path) },
  };
}

export default async function WebsitePage({ params }: Props) {
  const { lang } = await params;
  const { websiteDevelopment: copy } = await getDictionary(lang);
  return (
    <section className="bg-white text-[#0A0B0E]">
      <div className="mx-auto grid max-w-[1320px] gap-14 px-5 py-28 md:px-8 md:py-40 lg:grid-cols-[1.3fr_1fr] lg:gap-24">
        <div>
          <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">{copy.title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-600">{copy.intro}</p>
          <div className="mt-8"><Request service={copy.title} label={copy.cta} /></div>
        </div>
        <div>
          {[[copy.landing, copy.landingText], [copy.corporate, copy.corporateText]].map(([title, text], index) => (
            <div key={title} className="grid grid-cols-[3rem_1fr] border-t border-gray-200 py-7">
              <span aria-hidden className="font-mono text-[#2554FF]">0{index + 1}</span>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
                <p className="mt-3 leading-relaxed text-gray-600">{text}</p>
              </div>
            </div>
          ))}
          <p className="border-t border-gray-200 pt-6 text-sm leading-relaxed text-gray-600">{copy.note}</p>
        </div>
      </div>
    </section>
  );
}
