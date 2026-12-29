import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { staticTestimonials, staticTestimonialsRu, staticTestimonialsEn, staticTestimonialsZh } from '@/lib/static-data';
import type { Testimonial } from '@/lib/types';
import { logger } from '@/lib/logger';
import { presentTestimonial } from '@/lib/testimonial-presentation';
import { getDictionary, type Locale } from '@/lib/dictionaries';

import media from '@/data/review-media.json';

interface CmsReview extends Testimonial {
  hidden?: boolean;
  coverImage?: string;
  videoFileId?: string;
  audioFileId?: string;
  videoShape?: 'portrait' | 'round';
}

interface ReviewLibrary {
  managed: boolean;
  items: CmsReview[];
}

const QUERY = `{
  "managed": *[_id == "websiteState"][0].reviewsManaged == true,
  "items": *[_type == "testimonial" && defined(name) && !(_id in path("drafts.**"))] | order(coalesce(order, 999) asc, _createdAt desc) {
    _id, hidden, videoShape, durationSeconds,
    "name": coalesce(localizedName[$lang], name),
    "avatar": coalesce(avatar, ""),
    "image": image.asset->url,
    "coverImage": coverImage.asset->url,
    "imageHint": coalesce(imageHint, name),
    videoUrl, audioUrl,
    "videoFileId": videoFile.asset._ref,
    "audioFileId": audioFile.asset._ref,
    "audioFileUrl": audioFile.asset->url,
    "videoFileUrl": videoFile.asset->url,
    "company": coalesce(company[$lang], company.uz, company.en, ""),
    "quote": coalesce(quote[$lang], quote.uz, quote.en, "")
  }
}`;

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

// Only substitute a local file when it is the checked, byte-identical CMS asset.
// Newly uploaded media and editorial cover changes in Studio take precedence.
function prepareReviews(rows: CmsReview[]): Testimonial[] {
  return rows.map(({ videoFileId, audioFileId, coverImage, videoShape, ...row }) => {
    const vimeo = row.videoUrl?.match(/^https:\/\/(?:player\.|www\.)?vimeo\.com\/(?:video\/)?(\d+)(?:[/?]|$)/)?.[1];
    const ref = media.find((entry) => entry.id === row._id
      || (vimeo && entry.vimeo === vimeo)
      || (entry.video && (row.videoUrl === entry.video || row.videoFileUrl === entry.video))
      || (entry.audio && row.audioUrl === entry.audio));
    const original = !row.videoFileUrl || row.videoFileUrl === ref?.video || Boolean(videoFileId && ref?.originalFile === videoFileId);
    const useMirror = original && ref?.video
      && (row.videoUrl === ref.video || row.videoFileUrl === ref.video || (vimeo && vimeo === ref.vimeo));
    const videoFileUrl = useMirror ? ref?.video : row.videoFileUrl;
    const audioFileUrl = audioFileId && ref?.originalFile === audioFileId && ref.audio === row.audioUrl
      ? ref.audio : row.audioFileUrl;
    const image = ref?.assetHash && coverImage?.includes('/' + ref.assetHash + '-')
      ? ref.cover : coverImage || ref?.cover || row.image || '';
    const seconds = row.durationSeconds ?? (useMirror ? ref?.seconds : undefined);
    return presentTestimonial({
      ...row,
      image,
      videoFileUrl,
      audioFileUrl,
      roundVideo: videoShape ? videoShape === 'round' : Boolean(useMirror && ref?.round),
      durationSeconds: Number.isSafeInteger(seconds) && seconds && seconds > 0 ? seconds : undefined,
    });
  });
}

function getFallback(lang: string): Testimonial[] {
  if (lang === 'ru') return prepareReviews(staticTestimonialsRu);
  if (lang === 'en') return prepareReviews(staticTestimonialsEn);
  if (lang === 'zh') return prepareReviews(staticTestimonialsZh);
  return prepareReviews(staticTestimonials);
}

export async function fetchTestimonials(lang: string): Promise<Testimonial[]> {
  let existing: Testimonial[] = [];
  try {
    const result = await sanityFetch<ReviewLibrary | CmsReview[]>(QUERY, { lang }, { tags: [SANITY_TAGS.all, SANITY_TAGS.testimonials, SANITY_TAGS.settings] });
    const rows = Array.isArray(result) ? result : result.items;
    existing = prepareReviews(rows.filter((row) => !row.hidden));
    // An unpublish or deliberate empty list must not resurrect a removed review.
    if (!Array.isArray(result) && result.managed) return existing;
  } catch (e) {
    logger.error('Sanity testimonials fetch failed, using fallback:', e);
  }

  const dictionary = await getDictionary(lang as Locale);
  const identities = new Set(existing.map((row) => row._id).filter(Boolean));
  const names = new Set(existing.map((row) => row.name.trim().toLowerCase()));
  const files = new Set(existing.map((row) => row.videoFileUrl || row.videoUrl || row.audioUrl).filter(Boolean));
  const missing = (row: Testimonial) => !identities.has(row._id)
    && !names.has(row.name.trim().toLowerCase())
    && !files.has(row.videoFileUrl || row.videoUrl || row.audioUrl);
  return [
    ...prepareReviews(channelReviews(dictionary.channelReviews)).filter(missing),
    ...existing,
    ...getFallback(lang).filter(missing),
  ];
}
