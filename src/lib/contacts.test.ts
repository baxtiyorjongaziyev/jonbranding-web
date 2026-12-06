import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_CONTACTS, PHONE_DISPLAY, PHONE_E164, TELEGRAM_CHANNEL_URL, TELEGRAM_CONTACT_URL } from './contacts';
import { formatUzPhone, mergeSiteContacts } from './site-contacts';

// "Bizga yozing" degan joylar. Ular kanalga (yozib bo'lmaydi) olib bormasligi kerak.
const CONTACT_SURFACES = [
  'src/app/[lang]/aloqa/aloqa-client.tsx',
  'src/components/layout/mobile-nav-bar.tsx',
  'src/components/contact-modal.tsx',
  'src/components/sections/at-modal.tsx',
  'src/app/[lang]/diagnostika/diagnostics-client.tsx',
  'src/components/sales/lead-modal.tsx',
] as const;

describe('Telegram contact links', () => {
  it('keeps the messageable account separate from the portfolio channel', () => {
    expect(TELEGRAM_CONTACT_URL).not.toBe(TELEGRAM_CHANNEL_URL);
    expect(TELEGRAM_CONTACT_URL.toLowerCase()).not.toContain('t.me/jonbranding');
  });

  it.each(CONTACT_SURFACES)('%s does not send visitors to the channel', (file) => {
    const source = readFileSync(file, 'utf8');
    expect(source).not.toMatch(/t\.me\/jonbranding\b/i);
  });
});

// Yagona manba: telefon/kontakt havolalari faqat contacts.ts da (va Sanity sxemasining
// initialValue'sida) yoziladi. Yangi joyga qo'lda yozilsa — test yiqiladi.
const ALLOWED = new Set(['src/lib/contacts.ts', 'src/sanity/schemaTypes/settings.ts']);
// Oddiy substring qidiruv (URL tekshiruvi emas) — manba matnida literal borligini topadi.
const LITERALS = ['998792000097', '998 79 200 00 97', 't.me/baxtiyorjongaziyev', 'instagram.com/jon.branding'];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p.split(path.sep).join('/'));
  }
  return out;
}

describe('contacts single source', () => {
  it('no hardcoded phone / contact links outside contacts.ts', () => {
    const offenders = walk('src')
      .filter((f) => !ALLOWED.has(f))
      .filter((f) => {
        const src = readFileSync(f, 'utf8');
        const lower = src.toLowerCase();
        return LITERALS.some((lit) => lower.includes(lit));
      });
    expect(offenders).toEqual([]);
  });

  it('display and E.164 phone agree', () => {
    expect(formatUzPhone(PHONE_E164)).toBe(PHONE_DISPLAY);
  });
});

describe('mergeSiteContacts', () => {
  it('falls back when siteSettings is missing', () => {
    expect(mergeSiteContacts(null)).toEqual(DEFAULT_CONTACTS);
  });

  it('uses Sanity values and ignores invalid ones', () => {
    const merged = mergeSiteContacts({ phone: '+998 90 123 45 67', instagram: 'javascript:alert(1)', telegramChannel: 'https://t.me/x' });
    expect(merged.phoneE164).toBe('+998901234567');
    expect(merged.phoneDisplay).toBe('+998 90 123 45 67');
    expect(merged.instagramUrl).toBe(DEFAULT_CONTACTS.instagramUrl);
    expect(merged.telegramChannelUrl).toBe('https://t.me/x');
  });
});
