// Kontaktlar — yagona manba. Kodda telefon/Telegram/Instagram literali faqat shu
// faylda bo'ladi (contacts.test.ts tekshiradi). Sanity `siteSettings` to'ldirilsa,
// server tomonda `getSiteContacts()` (src/lib/site-contacts.ts) ustun turadi, bu
// qiymatlar esa zaxira.
//
// `t.me/jonbranding` KANAL (portfolio, obunachilar uchun): unga yozib bo'lmaydi.
// "Bizga yozing" tugmalari doim yoziladigan akkauntga olib borishi kerak
// (docs/audits/2026-11-07-konversiya-audit.md, K-10).

/** E.164 — schema.org `telephone`, `tel:` havola. */
export const PHONE_E164 = '+998792000097';
/** Ekranda ko'rinadigan shakl. */
export const PHONE_DISPLAY = '+998 79 200 00 97';
export const PHONE_TEL_HREF = `tel:${PHONE_E164}`;

/** Mijoz yozadigan Telegram akkaunt ("Send Message"). */
export const TELEGRAM_CONTACT_URL = 'https://t.me/baxtiyorjongaziyev';

/** Portfolio kanali — faqat "kuzatish" uchun (footer ikonkasi, sameAs). */
export const TELEGRAM_CHANNEL_URL = 'https://t.me/jonbranding';

export const INSTAGRAM_URL = 'https://www.instagram.com/jon.branding/';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/baxtiyorjongaziyev/';

export function contactPhone(value: unknown) {
  if (typeof value !== 'string' || !/^\+?[\d ()-]+$/.test(value)) return;
  const phone = value.replace(/\D/g, '');
  if (!value.startsWith('+') && !phone.startsWith('998')) return;
  if (!/^[1-9]\d{8,14}$/.test(phone) || (phone.startsWith('998') && phone.length !== 12)) return;
  return '+' + phone;
}

export function telegramProfile(value: unknown): value is string {
  return typeof value === 'string' && /^https:\/\/t\.me\/[a-z0-9_]{1,32}\/?$/i.test(value)
    && !/^https:\/\/t\.me\/(?:c|s|joinchat|share|addstickers|proxy|login)\/?$/i.test(value);
}

export function instagramProfile(value: unknown): value is string {
  return typeof value === 'string' && /^https:\/\/(?:www\.)?instagram\.com\/[a-z0-9_.]{1,30}\/?$/i.test(value)
    && !/(?:\/\.|\.(?:\.|\/?$))/.test(value)
    && !/\/(?:p|reel|reels|stories|explore|accounts|direct)\/?$/i.test(value);
}

export function linkedInProfile(value: unknown): value is string {
  return typeof value === 'string' && /^https:\/\/(?:www\.)?linkedin\.com\/in\/[a-z0-9_-]+\/?$/i.test(value);
}

export function handleFromProfile(url: string) {
  return '@' + url.split('/')[3];
}

export const DEFAULT_CONTACTS = {
  phoneE164: PHONE_E164,
  phoneDisplay: PHONE_DISPLAY,
  phoneHref: PHONE_TEL_HREF,
  telegramContactUrl: TELEGRAM_CONTACT_URL,
  telegramContactHandle: handleFromProfile(TELEGRAM_CONTACT_URL),
  telegramChannelUrl: TELEGRAM_CHANNEL_URL,
  telegramChannelHandle: handleFromProfile(TELEGRAM_CHANNEL_URL),
  instagramUrl: INSTAGRAM_URL,
  instagramHandle: handleFromProfile(INSTAGRAM_URL),
  linkedinUrl: LINKEDIN_URL,
};

export type SiteContacts = typeof DEFAULT_CONTACTS;
