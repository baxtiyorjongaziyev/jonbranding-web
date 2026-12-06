import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import { DEFAULT_CONTACTS, type SiteContacts } from '@/lib/contacts';
import { logger } from '@/lib/logger';

// Sanity `siteSettings` (bitta hujjat) — kontaktlarni CMS'dan boshqarish. Hujjat
// bo'lmasa yoki maydon bo'sh/noto'g'ri bo'lsa contacts.ts qiymati ishlatiladi.
const QUERY = `*[_type == "siteSettings"][0]{ phone, telegramPersonal, telegramChannel, instagram }`;

type Raw = { phone?: string; telegramPersonal?: string; telegramChannel?: string; instagram?: string } | null;

const digits = (s: string) => s.replace(/\D/g, '');

/** "+9989XXXXXXXX" -> "+998 9X XXX XX XX" (faqat O'zbekiston raqami uchun). */
export function formatUzPhone(e164: string): string {
  const d = digits(e164);
  if (d.length !== 12 || !d.startsWith('998')) return e164;
  return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
}

const isHttpUrl = (u?: string): u is string => !!u && /^https:\/\/[^\s]+$/.test(u);

export function mergeSiteContacts(raw: Raw): SiteContacts {
  if (!raw) return DEFAULT_CONTACTS;
  const phoneDigits = raw.phone ? digits(raw.phone) : '';
  const phoneE164 = phoneDigits.length >= 9 && phoneDigits.length <= 15 ? `+${phoneDigits}` : DEFAULT_CONTACTS.phoneE164;
  return {
    phoneE164,
    phoneDisplay: phoneE164 === DEFAULT_CONTACTS.phoneE164 ? DEFAULT_CONTACTS.phoneDisplay : formatUzPhone(phoneE164),
    telegramContactUrl: isHttpUrl(raw.telegramPersonal) ? raw.telegramPersonal : DEFAULT_CONTACTS.telegramContactUrl,
    telegramChannelUrl: isHttpUrl(raw.telegramChannel) ? raw.telegramChannel : DEFAULT_CONTACTS.telegramChannelUrl,
    instagramUrl: isHttpUrl(raw.instagram) ? raw.instagram : DEFAULT_CONTACTS.instagramUrl,
  };
}

export async function getSiteContacts(): Promise<SiteContacts> {
  try {
    const raw = await sanityFetch<Raw>(QUERY, {}, { tags: [SANITY_TAGS.all, SANITY_TAGS.settings] });
    return mergeSiteContacts(raw);
  } catch (error) {
    logger.warn('[site-contacts] Sanity siteSettings o\'qilmadi, zaxira ishlatiladi', { error: String(error) });
    return DEFAULT_CONTACTS;
  }
}
