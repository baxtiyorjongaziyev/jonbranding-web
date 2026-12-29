// Dictionary type interfaces generated from src/locales/uz.json

export interface HeroDictionary {
  agencyTagline?: string;
  preHeadline?: string;
  title?: string;
  descriptionPlain?: string;
  description?: string;
  headlines?: string[];
  buttonTexts?: string[];
  buttonHint?: string;
  cta?: string;
  ctaSecondary?: string;
  proofItems?: string[];
  auditTitle?: string;
  auditSubtitle?: string;
  auditScore?: string;
  auditScoreLabel?: string;
  auditSignals?: string[];
  showcaseTags?: string[];
}

export interface TrustedByDictionary {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  metrics?: Array<{ value: string; label: string }>;
}

export interface TestimonialsDictionary {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  playVideo?: string;
  playAudio?: string;
  pauseAudio?: string;
  textReviewsTitle?: string;
  textReviewsSubtitle?: string;
}

export interface FounderDictionary {
  title?: string;
  message?: string;
  points?: Array<{ icon: string; text: string }>;
  phoneButton?: string;
  telegramButton?: string;
  videoButton?: string;
  videoAlt?: string;
  principles?: string[];
}

export interface ProcessDictionary {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  phases?: Array<{ phase: string; badge?: string; title: string; description: string; tasks: string[]; steps?: string[] }>;
  ctaTitle?: string;
  ctaDesc?: string;
  ctaButton?: string;
  proofItems?: string[];
}

export interface BeforeAfterDictionary {
  title?: string;
  subtitle?: string;
  zoom: string;
  close: string;
  beforeLabel?: string;
  afterLabel?: string;
  /** Keyslar ro'yxatining aria-label'i. */
  casesLabel?: string;
  /** `{brand}` o'rniga keys nomi qo'yiladi. */
  viewCase?: string;
  /** Keys id → soha nomi. */
  cases?: Record<string, string>;
  labels?: Record<string, string>;
  previous: string;
  next: string;
}

export interface BlogPreviewDictionary {
  title?: string;
  subtitle?: string;
  readMore?: string;
  viewAll?: string;
}

export interface LeadMagnetDictionary {
  title?: string;
  subtitle?: string;
  cta?: string;
  magnets?: Array<{ id: string; icon: string; title: string; subtitle?: string; desc: string; description?: string; tag?: string; action?: string; href?: string; cta?: string }>;
  checklistContent?: Record<string, unknown>;
}

export interface CtaBlockDictionary {
  title?: string;
  description?: string;
  buttonText?: string;
}

export interface ServiceSectionsDictionary {
  title?: string;
  subtitle?: string;
  services?: Array<{
    id: string;
    title: string;
    description: string;
    features?: string[];
    price?: string;
    href?: string;
  }>;
}

export interface GalleryDictionary {
  title?: string;
  subtitle?: string;
}

export interface PickTwoSelectorDictionary {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  options?: Array<{ id: string; label: string; icon?: string }>;
  messages?: Record<string, string>;
  tooltip?: string;
}
