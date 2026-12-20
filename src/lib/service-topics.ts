import { translatedBlogSlug } from './i18n/blog-slugs';
import { getLocalizedPath, type Locale } from './i18n/locale';

// Editorial order matters. Only titles found in the current locale's published
// index are linked. A CMS post can join the list via its relatedService field.
export const serviceTopics = {
  naming: {
    href: '/xizmatlar/neyming', price: '/narxlar#service-naming', label: 'naming',
    articles: [
      'kuchli-brend-nomini-tanlash-uchun-7-qoida',
      'kompaniya-va-mahsulot-nomi',
      'naming-jarayoni',
      'neyming-jarayoni-brend-nomi-tanlash-bosqichlari',
      'brend-nomi-tanlash-mukammal-nomning-6-ta-belgisi',
      'dokonga-nom-tanlash',
    ],
  },
  logo: {
    href: '/xizmatlar/logo-dizayni', price: '/narxlar#service-logo', label: 'logo_design',
    articles: [
      'kichik-biznes-uchun-logo-xatolari',
      'firma-uslubi-va-logotip-farqi-qachon-toliq-stil-kerak',
      'logotip-narxi-toshkent-byudjet-nimaga-bogliq-va-qanday-tanlanadi',
      'brend-identifikatsiyasi-nima',
    ],
  },
  identity: {
    href: '/xizmatlar/firmenniy-stil', price: '/narxlar#service-visual-identity', label: 'corporate_style',
    articles: [
      'brend-identifikatsiyasi-nima',
      'firma-uslubi-va-logotip-farqi-qachon-toliq-stil-kerak',
      'brend-uchun-ranglar-palitrasi',
      'firma-uslubi-nimadan-iborat-logotipdan-tashqari-7-asosiy-element',
      'ijtimoiy-tarmoqlar-uchun-dizayn',
      'den-aroma-case-study',
      'biznes-upakovka-nima',
    ],
  },
  brandbook: {
    href: '/xizmatlar/brandbook', price: '/narxlar#service-brandbook', label: 'brandbook',
    articles: [
      'brendbuk-nima',
      'brendbuk-va-guideline-farqi-biznesingiz-uchun-qaysi-biri-zarur',
      'brendbuk-nima-biznes-uchun-brend-qollanmasining-tarkibi',
      'brend-identifikatsiyasi-nima',
    ],
  },
  packaging: {
    href: '/xizmatlar/qadoq-dizayni', price: '/narxlar#service-packaging', label: 'packaging_design',
    articles: [
      'packaging-dizayni-sirlari',
      'etiketka-dizayni-majburiy-malumotlarni-togri-joylash',
      'qadoq-dizayni-mahsulot-polkada-3-soniyada-qanday-tanlanadi',
      'brend-uchun-ranglar-palitrasi',
    ],
  },
  patent: {
    href: '/xizmatlar/patent', price: '/xizmatlar/patent-kalkulyatori', label: 'patent',
    articles: [
      'tovar-belgisini-royxatdan-otkazish-qollanma',
      'patentlash-narxi-qancha-2026',
      'tezkor-patentlash-10-kunda-2026',
      'trademark-registration-guide-uzbekistan-2026',
      'how-much-does-patent-cost-2026',
      'expedited-trademark-registration-2026',
      'brendni-qonuniy-himoya-qilish',
      'brendni-ogrilikdan-himoya-qilish',
      'logotipni-patentlash-kechiktirib-bolmaydi-2026',
      'xalqaro-patentlash-madrid-tizimi-2026',
      'international-trademark-madrid-system-2026',
      'logo-trademark-registration-why-cant-wait-2026',
      'how-to-protect-brand-from-theft-2026',
    ],
  },
  strategy: {
    href: '/brand-strategy', price: '/narxlar#service-brand-strategy', label: 'brand_strategy',
    articles: [
      'brend-strategiyasi-muvaffaqiyat-poydevori',
      'brending-nima-va-u-biznesga-qanday-yordam-beradi',
      'startup-uchun-brend-yaratish',
      'kommunikatsion-strategiya-qanday-ishlaydi',
      'ozbek-brendlari-tahlili',
      'restoran-brendi-keysi',
      'ozbekiston-brending-trendlari-2024',
      'brending-mutaxassisi-bolish-yoli',
    ],
  },
  posm: {
    href: '/xizmatlar/posm-materiallar', price: '/xizmatlar/posm-materiallar#posm-tariffs', label: 'posm',
    articles: [
      'posm-materiallar-va-savdo-nuqtasi-dizayni-boyicha-korsatma',
      'posm-materiallar-vobler-stoper-va-shelf-talker-farqi',
      'posm-reklama-materiallari-rastada-ajralib-turish-sirlari',
      'packaging-dizayni-sirlari',
    ],
  },
  wrap: {
    href: '/xizmatlar/car-wrap-design', price: '/xizmatlar/car-wrap-design#car-wrap-tariffs', label: 'wrap',
    articles: [
      'avtomobil-brendlash-toshkentda-harakatlanuvchi-reklama',
      'avtomobilni-toliq-yoki-qisman-brendlash',
      'car-wrap-dizaynida-oqiladigan-masofa-va-kontrast-qoidalari',
      'mashinaga-reklama-yetkazib-berish-xizmati-uchun-car-wrap',
      'brend-identifikatsiyasi-nima',
    ],
  },
  targeting: {
    href: '/xizmatlar/targeting', price: '/xizmatlar/targeting#targeting-tariffs', label: 'targeting',
    articles: ['ijtimoiy-tarmoqlar-uchun-dizayn', 'kommunikatsion-strategiya-qanday-ishlaydi'],
  },
  website: {
    href: '/xizmatlar/veb-sayt', price: '/xizmatlar/veb-sayt#website-consultation', label: 'webDevelopment',
    articles: [],
  },
} as const;

export type ServiceTopic = keyof typeof serviceTopics;
export type ArticleReference = { slug: string; title: string; relatedService?: string };
const topics = Object.keys(serviceTopics) as ServiceTopic[];

export function articleTopic(slug: string, relatedService?: string): ServiceTopic | undefined {
  const primary = topics.find(key => serviceTopics[key].href === relatedService);
  if (primary) return primary;
  const original = translatedBlogSlug('uz', slug);
  // Some guides help more than one service. Route them back to their main topic.
  if (original === 'brend-identifikatsiyasi-nima' || original.startsWith('firma-uslubi-')) return 'identity';
  return topics.find(key => serviceTopics[key].articles.some(article => article === original));
}

export function topicDestination(topic: ServiceTopic, lang: Locale) {
  const { href, price } = serviceTopics[topic];
  if (lang === 'en' || lang === 'zh') {
    if (topic === 'strategy') return price;
    if (topic === 'patent') return '/narxlar#service-trademark-standard';
  }
  return href;
}

export function relatedArticles(
  topic: ServiceTopic, lang: Locale, published: ArticleReference[], currentSlug?: string,
) {
  const { articles, href } = serviceTopics[topic];
  const bySlug = new Map(published.filter(post =>
    typeof post?.title === 'string' && post.title.trim() && typeof post.slug === 'string'
    && /^[a-z0-9][a-z0-9_-]*$/i.test(post.slug),
  ).map(post => [post.slug, post]));
  const preferred = articles.map(slug => translatedBlogSlug(lang, slug));
  const recent = published.filter(post => post?.relatedService === href).map(post => post.slug);
  // Keep two editorial picks up front and leave room for the latest article.
  const picks = currentSlug === 'kuchli-brend-nomini-tanlash-uchun-7-qoida' ? 3 : 2;
  const order = [...preferred.slice(0, picks), ...recent, ...preferred.slice(picks)];
  const links = [];
  for (const slug of new Set(order)) {
    const post = bySlug.get(slug);
    if (!post || slug === currentSlug) continue;
    if (topic === 'naming') {
      // These pages already link directly to one another in their main content.
      const shop = 'dokonga-nom-tanlash';
      const rules = 'kuchli-brend-nomini-tanlash-uchun-7-qoida';
      if (slug === shop && (!currentSlug || currentSlug === rules)) continue;
      if ((currentSlug === shop || currentSlug === 'kompaniya-va-mahsulot-nomi') && slug === rules) continue;
    }
    links.push({ href: getLocalizedPath(lang, '/blog/' + slug), label: post.title });
    if (links.length === (currentSlug ? 2 : 3)) break;
  }
  return links;
}
