/**
 * Chek-list PDF'lari (`public/magnets/`) faqat formada telefon raqamini qoldirgan odamga ochiladi.
 * `/api/submit-form` ariza saqlangach 24 soatlik imzolangan kalit beradi, `website-edge-guard` uni tekshiradi.
 * Fayl Worker o'ramiga ham qo'shiladi: nomlar boshqa modullar bilan to'qnashmasin.
 */
const PDF_KEY_AGE_MS = 24 * 60 * 60 * 1000;

async function pdfKeySignature(expires: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const digest = await crypto.subtle.sign('HMAC', key, encoder.encode(`jonbranding:pdf:v1\n${expires}`));
  return Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
}

export async function createPdfKey(secret: string | undefined, now = Date.now()): Promise<string> {
  if (!secret?.trim()) return '';
  const expires = String(now + PDF_KEY_AGE_MS);
  return `${expires}.${await pdfKeySignature(expires, secret.trim())}`;
}

export async function validPdfKey(key: string | null, secret: string | undefined, now = Date.now()): Promise<boolean> {
  if (!secret?.trim() || !key || !/^\d{13}\.[0-9a-f]{64}$/.test(key)) return false;
  const [expires, actual] = key.split('.');
  if (Number(expires) <= now) return false;
  const expected = await pdfKeySignature(expires, secret.trim());
  let difference = 0;
  for (let index = 0; index < expected.length; index++) difference |= expected.charCodeAt(index) ^ actual.charCodeAt(index);
  return difference === 0;
}

/** Himoyalangan manzil bo'lsa — kalitsiz odam yuboriladigan forma, aks holda `null`. `path` — dekodlangan yo'l. */
export function pdfFormPath(path: string): string | null {
  if (!/^\/+magnets(?:\/|$)/i.test(path)) return null;
  const lang = path.match(/-(ru|en|zh)\.pdf$/i)?.[1].toLowerCase();
  const form = /\/bosmaxona-[a-z]+\.pdf$/i.test(path) ? '/xizmatlar/qadoq-dizayni#bosmaxona-chek-list' : '/xizmatlar/neyming#patent-chek-list';
  return `${lang ? `/${lang}` : ''}${form}`;
}
