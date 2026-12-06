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
export const TELEGRAM_CONTACT_HANDLE = '@baxtiyorjongaziyev';

/** Portfolio kanali — faqat "kuzatish" uchun (footer ikonkasi, sameAs). */
export const TELEGRAM_CHANNEL_URL = 'https://t.me/jonbranding';

export const INSTAGRAM_URL = 'https://www.instagram.com/jon.branding/';
export const INSTAGRAM_HANDLE = '@jonbranding.uz';

export interface SiteContacts {
  phoneE164: string;
  phoneDisplay: string;
  telegramContactUrl: string;
  telegramChannelUrl: string;
  instagramUrl: string;
}

export const DEFAULT_CONTACTS: SiteContacts = {
  phoneE164: PHONE_E164,
  phoneDisplay: PHONE_DISPLAY,
  telegramContactUrl: TELEGRAM_CONTACT_URL,
  telegramChannelUrl: TELEGRAM_CHANNEL_URL,
  instagramUrl: INSTAGRAM_URL,
};
