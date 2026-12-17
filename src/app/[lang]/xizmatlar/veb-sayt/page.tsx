import { getDictionary, type Locale } from '@/lib/dictionaries';
import { getLocalizedPath, getLocalizedAbsoluteUrl, getLocaleAlternates } from '@/lib/i18n/locale';
import WebsiteLanding from './request';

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
  return <WebsiteLanding copy={copy} exampleHref={getLocalizedPath(lang, '/xizmatlar/logo-dizayni')} />;
}
