import { cache } from 'react';
import { SANITY_TAGS, sanityFetch } from '@/sanity/lib/client';
import {
  contactPhone, DEFAULT_CONTACTS, handleFromProfile, instagramProfile, linkedInProfile,
  telegramProfile, type SiteContacts,
} from '@/lib/contacts';
import { logger } from '@/lib/logger';

// Only Studio's fixed, published document. Never serialize the whole document.
const QUERY = `*[_type == "siteSettings" && _id == "siteSettings"][0]{
  phone, telegramPersonal, telegramChannel, instagram, linkedin
}`;
type Raw = Partial<Record<'phone' | 'telegramPersonal' | 'telegramChannel' | 'instagram' | 'linkedin', string>> | null;

const digits = (s: string) => s.replace(/\D/g, '');

/** "+9989XXXXXXXX" -> "+998 9X XXX XX XX" (faqat O'zbekiston raqami uchun). */
export function formatUzPhone(e164: string): string {
  const d = digits(e164);
  if (d.length !== 12 || !d.startsWith('998')) return e164;
  return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
}

export function mergeSiteContacts(raw: Raw): SiteContacts {
  if (!raw) return DEFAULT_CONTACTS;
  const phoneE164 = contactPhone(raw.phone) ?? DEFAULT_CONTACTS.phoneE164;
  const direct = telegramProfile(raw.telegramPersonal) ? raw.telegramPersonal : DEFAULT_CONTACTS.telegramContactUrl;
  const channel = telegramProfile(raw.telegramChannel) ? raw.telegramChannel : DEFAULT_CONTACTS.telegramChannelUrl;
  // A portfolio channel cannot accept inquiries. Never use it as the direct CTA.
  const directHandle = handleFromProfile(direct).toLowerCase();
  const channelHandle = handleFromProfile(channel).toLowerCase();
  const duplicate = directHandle === channelHandle;
  const telegramContactUrl = duplicate || directHandle === DEFAULT_CONTACTS.telegramChannelHandle.toLowerCase()
    ? DEFAULT_CONTACTS.telegramContactUrl : direct;
  const telegramChannelUrl = duplicate || channelHandle === handleFromProfile(telegramContactUrl).toLowerCase()
    ? DEFAULT_CONTACTS.telegramChannelUrl : channel;
  const instagramUrl = instagramProfile(raw.instagram) ? raw.instagram : DEFAULT_CONTACTS.instagramUrl;
  return {
    phoneE164, phoneDisplay: formatUzPhone(phoneE164), phoneHref: `tel:${phoneE164}`,
    telegramContactUrl, telegramContactHandle: handleFromProfile(telegramContactUrl),
    telegramChannelUrl, telegramChannelHandle: handleFromProfile(telegramChannelUrl),
    instagramUrl, instagramHandle: handleFromProfile(instagramUrl),
    linkedinUrl: linkedInProfile(raw.linkedin) ? raw.linkedin : DEFAULT_CONTACTS.linkedinUrl,
  };
}

export const getSiteContacts = cache(async (): Promise<SiteContacts> => {
  try {
    const raw = await sanityFetch<Raw>(QUERY, {}, { tags: [SANITY_TAGS.all, SANITY_TAGS.settings] });
    return mergeSiteContacts(raw);
  } catch (error) {
    logger.warn('[site-contacts] Sanity siteSettings o\'qilmadi, zaxira ishlatiladi', { error: String(error) });
    return DEFAULT_CONTACTS;
  }
});
