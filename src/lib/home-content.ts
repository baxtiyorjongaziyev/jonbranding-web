import { DEFAULT_CONTACTS, linkedInProfile } from '@/lib/contacts';
import baseline from '@/data/home-page.json';

export const homeSections = [
  ['gallery', 'Ishlarimiz'],
  ['brands', 'Mijozlar logotiplari'],
  ['services', 'Xizmatlar va narxlar'],
  ['options', 'Diagnostika va yechimlar'],
  ['comparisons', 'Oldin/Keyin'],
  ['reviews', 'Mijozlar fikrlari'],
  ['process', 'Jarayon va agentlik videosi'],
  ['founder', 'Asoschi'],
  ['faq', 'Ko‘p so‘raladigan savollar'],
  ['inquiry', 'Ariza shakli'],
] as const;

export type HomeSection = typeof homeSections[number][0];
export type HomeFilm = { file: string; poster: string; seconds?: number };
export type HomeArtwork = { slug: string; image?: string; mobileSrc?: string; detail?: string };
export type HomeContent = {
  sections: HomeSection[];
  gallery: HomeArtwork[];
  slides: HomeArtwork[];
  agencyWide: HomeFilm;
  agencyPhone: HomeFilm;
  founder: HomeFilm;
  featuredBrands: string[];
  linkedin: string;
};

export type UploadedPicture = { url?: string; id?: string; original?: string };
type ProjectImage = { slug?: string; image?: UploadedPicture; mobileImage?: UploadedPicture; detailImage?: UploadedPicture };
type StudioFilm = { posterImage?: UploadedPicture; url?: string; file?: string; seconds?: number };
export type StudioHome = {
  sections?: string[];
  slides?: ProjectImage[];
  gallery?: ProjectImage[];
  agencyWide?: StudioFilm;
  agencyPhone?: StudioFilm;
  founder?: StudioFilm;
  featuredBrands?: string[];
  linkedin?: string;
};

const sectionNames = new Set<string>(homeSections.map(([key]) => key));
const coverPath = /^https:\/\/cdn\.sanity\.io\/images\/h6ymmj0v\/production\/[a-zA-Z0-9_-]+\.(?:png|jpg|jpeg|webp|avif)$/;
const filmPath = /^https:\/\/cdn\.sanity\.io\/files\/h6ymmj0v\/production\/[a-zA-Z0-9_-]+\.mp4$/;
const localFilms = new Set([baseline.agencyWide.file, baseline.agencyPhone.file, baseline.founder.file]);

function picture(value?: UploadedPicture, mirror?: string) {
  if (!value?.url || !coverPath.test(value.url)) return;
  if (mirror && value.original && value.original === value.id) return mirror;
  return value.url;
}

function film(value: StudioFilm | undefined, initial: HomeFilm): HomeFilm {
  if (!value) return initial;
  const file = value.url && filmPath.test(value.url) ? value.url
    : value.file && localFilms.has(value.file) ? value.file : initial.file;
  const poster = picture(value.posterImage, initial.poster);
  return {
    file,
    poster: poster?.startsWith('https:') ? poster + '?w=1440&q=80&auto=format' : poster || initial.poster,
    seconds: value.seconds && Number.isSafeInteger(value.seconds) && value.seconds > 0 && value.seconds < 86400
      ? value.seconds : file === initial.file ? initial.seconds : undefined,
  };
}

const initialSlides = baseline.slides.map(({ slug, src, mobileSrc, detail }) => ({ slug, image: src, mobileSrc, detail }));
function collection(input: ProjectImage[] | undefined, initial: HomeArtwork[], limit: number): HomeArtwork[] {
  if (!Array.isArray(input)) return initial;
  const seen = new Set<string>();
  return input.slice(0, limit).flatMap(item => {
    const slug = item?.slug;
    if (!slug || !/^[a-z0-9-]+$/.test(slug) || seen.has(slug)) return [];
    seen.add(slug);
    const mirror = initial.find(project => project.slug === slug);
    return [{
      slug,
      image: picture(item.image, mirror?.image),
      mobileSrc: picture(item.mobileImage, mirror?.mobileSrc),
      detail: picture(item.detailImage, mirror?.detail),
    }];
  });
}

export function homeContent(data?: StudioHome | null): HomeContent {
  const order = Array.isArray(data?.sections)
    ? [...new Set(data.sections.filter((key): key is HomeSection => sectionNames.has(key)))] : [];
  return {
    sections: order.length ? order : homeSections.map(([key]) => key),
    slides: collection(data?.slides, initialSlides, 12),
    gallery: collection(data?.gallery, baseline.gallery, 48),
    agencyWide: film(data?.agencyWide, baseline.agencyWide),
    agencyPhone: film(data?.agencyPhone, baseline.agencyPhone),
    founder: film(data?.founder, baseline.founder),
    featuredBrands: Array.isArray(data?.featuredBrands) ? data.featuredBrands.filter(Boolean) : baseline.featuredBrands,
    linkedin: linkedInProfile(data?.linkedin) ? data.linkedin : DEFAULT_CONTACTS.linkedinUrl,
  };
}

export const defaultHome = homeContent();
