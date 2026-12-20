import { getDictionary, type Locale } from '@/lib/dictionaries';
import TopicLinks from '@/components/sections/topic-links';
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
  const { salesFlow, contactModal, faq, oishaWidget } = await getDictionary(lang);
  const labels = {
    name: contactModal.fields.name.label, phone: contactModal.fields.phone.label,
    consultation: salesFlow.consultation, submit: salesFlow.cta, privacy: salesFlow.privacy,
    faq: faq.title, error: oishaWidget.sales.error,
  };
  return (
    <>
      <WebsiteLanding labels={labels} lang={lang} copy={copy} exampleHref={getLocalizedPath(lang, '/xizmatlar/logo-dizayni')} />
      <TopicLinks lang={lang} topic="website" />
    </>
  );
}
