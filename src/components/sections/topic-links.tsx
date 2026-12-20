import { cache, type FC } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getDictionary } from '@/lib/dictionaries';
import { getLocalizedPath, locales, type Locale } from '@/lib/i18n/locale';
import { logger } from '@/lib/logger';
import markdownIndex from '@/lib/blog-markdown-index.json';
import {
  relatedArticles, serviceTopics, topicDestination, type ArticleReference, type ServiceTopic,
} from '@/lib/service-topics';
import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';

type Props = {
  lang: string;
  topic: ServiceTopic;
  currentSlug?: string;
  calculator?: boolean;
};

// One tagged index per locale, shared by service and article pages. Do not
// send readers to a draft, a removed article or an untranslated counterpart.
const publishedArticles = cache(async (lang: Locale): Promise<ArticleReference[]> => {
  try {
    const posts = await sanityFetch<ArticleReference[]>(
      `*[_type == "post" && !(_id in path("drafts.**")) && language == $lang
         && defined(slug.current) && defined(title)] | order(publishedAt desc) {
         "slug": slug.current, title, relatedService
       }`,
      { lang },
      { tags: [SANITY_TAGS.all, SANITY_TAGS.post] },
    );
    return [...markdownIndex[lang], ...posts];
  } catch (error) {
    logger.warn('Related articles unavailable from Sanity', { lang, error });
    return markdownIndex[lang];
  }
});

type Destination = { href: string; label: string };

function LinkList({ links, heading }: { links: Destination[]; heading: string }) {
  return (
    <div className="min-w-0">
      <h2 className="mb-4 text-xl font-semibold tracking-tight text-[#0A0B0E]">{heading}</h2>
      <ul className="divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              prefetch={false}
              className="group flex min-h-12 items-center justify-between gap-4 py-3 text-base leading-snug text-[#0A0B0E] underline-offset-4 hover:text-[#1D4ED8] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2554FF]"
            >
              <span className="break-words">{label}</span>
              <ArrowUpRight aria-hidden="true" size={18} className="shrink-0 text-[#2554FF]" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

type NavigationProps = Omit<Props, 'lang'> & {
  locale: Locale;
  dictionary: Awaited<ReturnType<typeof getDictionary>>;
  posts?: ArticleReference[];
};

export function TopicNavigation({ locale, dictionary, posts = [], topic, currentSlug, calculator }: NavigationProps) {
  const { topicLinks: copy, header } = dictionary;
  const { price, label } = serviceTopics[topic];
  const service = topicDestination(topic, locale);
  const link = (path: string, text: string) => ({ href: getLocalizedPath(locale, path), label: text });
  const actions: Destination[] = [];
  if (calculator) {
    actions.push(link(service, copy[label] ?? header[label]));
  }
  if (!calculator && !(currentSlug && service === price)) {
    actions.push(link(price, copy[topic + 'Price']));
  }
  if (currentSlug === 'firma-uslubi-va-logotip-farqi-qachon-toliq-stil-kerak') {
    actions.push(link(serviceTopics.logo.href, header.logo_design));
  }
  if (topic === 'website') {
    actions.push(link(service + '#website-examples', copy.websiteExamples));
    actions.push(link(service + '#website-goal', copy.websiteType));
  } else if (!currentSlug && !calculator && topic !== 'targeting') {
    actions.push(link('/portfolio', copy.examples));
  }
  if (!currentSlug) actions.push(link('/aloqa', copy.contact));
  actions.push(link('/xizmatlar', copy.hub));

  const articles = relatedArticles(topic, locale, posts, currentSlug);
  return (
    <aside
      data-topic={topic}
      aria-label={copy.more}
      className={currentSlug ? 'mt-12' : 'border-t border-[#E5E7EB] bg-white px-5 py-12 md:px-10 md:py-20'}
    >
      <div className={currentSlug ? 'space-y-9' : 'mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:gap-16'}>
        {articles.length > 0 && <LinkList heading={copy.articles} links={articles} />}
        <LinkList heading={copy.actions} links={actions} />
      </div>
    </aside>
  );
}

const TopicLinks: FC<Props> = async ({ lang, ...props }) => {
  const locale = locales.find(item => item === lang) ?? 'uz';
  const [dictionary, posts] = await Promise.all([getDictionary(locale), publishedArticles(locale)]);
  return <TopicNavigation {...props} locale={locale} dictionary={dictionary} posts={posts} />;
};

export default TopicLinks;
