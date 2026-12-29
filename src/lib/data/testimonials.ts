import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { staticTestimonials, staticTestimonialsRu, staticTestimonialsEn, staticTestimonialsZh } from '@/lib/static-data';
import type { Testimonial } from '@/lib/types';
import { logger } from '@/lib/logger';
import { presentTestimonial } from '@/lib/testimonial-presentation';
import { getDictionary, type Locale } from '@/lib/dictionaries';

const QUERY = `
  *[_type == "testimonial"] | order(coalesce(order, 999) asc) {
    _id,
    "name": coalesce(localizedName[$lang], name),
    "avatar": coalesce(avatar, "??"),
    "image": image.asset->url,
    "imageHint": coalesce(imageHint, name),
    "videoUrl": videoUrl,
    "audioUrl": audioUrl,
    "audioFileUrl": audioFile.asset->url,
    "videoFileUrl": videoFile.asset->url,
    "company": coalesce(company[$lang], company.uz, company.en, ""),
    "quote": coalesce(quote[$lang], quote.uz, quote.en, "")
  }
`;

const localVideos: Readonly<Record<string, [string, string]>> = {
  '1205182267': ['almaz-shoes', 'hikmatulloh-toxirov-cover'],
  '1141138719': ['den-aroma', 'den-aroma'],
  '1109892890': ['sherzod-beknazarov', 'sherzod-beknazarov'],
};

// Public channel posts 23 and 24 are a single recommendation. The written
// excerpt from 21 omits the rest of the conversation and the profile images.
function channelReviews(t: typeof import('@/locales/uz.json')['channelReviews']): Testimonial[] {
  const video = (slug: string, name: string, company: string): Testimonial => ({
    _id: slug, name, company, avatar: name[0], imageHint: name, quote: '',
    image: `/images/testimonials/${slug}.webp`,
    videoFileUrl: `/videos/testimonials/${slug}.mp4`,
  });
  return [
    video('sherbek-muborak-davra', t.sherbek, t.projects),
    video('qadoq-patent', t.packaging, t.packageService),
    {
      _id: 'mohim-pardalari', name: t.curtains, company: 'Melamus', avatar: 'M',
      image: '', imageHint: '', quote: t.quote,
    },
  ];
}

function applyLocalCovers(testimonials: Testimonial[]): Testimonial[] {
  return testimonials.map((testimonial) => {
    const id = testimonial.videoUrl?.match(/^https:\/\/(?:player\.|www\.)?vimeo\.com\/(?:video\/)?(\d+)(?:[/?]|$)/)?.[1];
    const local = id && localVideos[id];
    if (local) {
      const [video, poster] = local;
      return presentTestimonial({
        ...testimonial,
        image: `/images/testimonials/${poster}.webp`,
        videoFileUrl: `/videos/testimonials/${video}.mp4`,
      });
    }
    return presentTestimonial(testimonial);
  });
}

function getFallback(lang: string): Testimonial[] {
  if (lang === 'ru') return applyLocalCovers(staticTestimonialsRu);
  if (lang === 'en') return applyLocalCovers(staticTestimonialsEn);
  if (lang === 'zh') return applyLocalCovers(staticTestimonialsZh);
  return applyLocalCovers(staticTestimonials);
}

export async function fetchTestimonials(lang: string): Promise<Testimonial[]> {
  const dictionary = await getDictionary(lang as Locale);
  const additions = channelReviews(dictionary.channelReviews);
  const fallback = getFallback(lang);
  let existing = fallback;
  try {
    const data = await sanityFetch<Testimonial[]>(QUERY, { lang }, { tags: [SANITY_TAGS.all, SANITY_TAGS.testimonials] });
    if (data && data.length > 0) {
      const sanityNames = new Set(data.map((t) => t.name.toLowerCase().trim()));
      existing = [
        ...applyLocalCovers(data),
        ...fallback.filter((f) => !sanityNames.has(f.name.toLowerCase().trim())),
      ];
    }
  } catch (e) {
    logger.error('Sanity testimonials fetch failed, using fallback:', e);
  }
  const newReviews = additions.filter((item) => !existing.some((row) =>
    row._id === item._id || row.name.trim().toLowerCase() === item.name.trim().toLowerCase()
    || (item.videoFileUrl && row.videoFileUrl === item.videoFileUrl),
  ));
  return [...newReviews, ...existing];
}
