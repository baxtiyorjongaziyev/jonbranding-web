import { execFileSync } from 'node:child_process';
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
const LITERALS = ['998792000097', '998 79 200 00 97', 't.me/baxtiyorjongaziyev', 'instagram.com/jon.branding', 'linkedin.com/in/baxtiyorjongaziyev'];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p.split(path.sep).join('/'));
  }
  return out;
}

describe('contacts single source', () => {
  it.runIf(process.features.typescript)('loads the settings defaults in native Node without Next.js', () => {
    const contacts = execFileSync(process.execPath, [
      '--no-warnings', '--input-type=module', '--eval',
      "import { DEFAULT_CONTACTS } from './src/lib/contacts.ts'; process.stdout.write(JSON.stringify(DEFAULT_CONTACTS));",
    ], { encoding: 'utf8' });
    expect(JSON.parse(contacts)).toEqual(DEFAULT_CONTACTS);
  });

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
  it('derives the visible account names and dial link from the actual destinations', () => {
    expect(DEFAULT_CONTACTS.instagramHandle).toBe('@jon.branding');
    const links = mergeSiteContacts({
      instagram: 'https://instagram.com/studio.team/',
      telegramPersonal: 'https://t.me/test_contact/',
      telegramChannel: 'https://t.me/test_news',
      phone: '+998 90 123 45 67',
    });
    expect(links).toMatchObject({
      instagramHandle: '@studio.team',
      telegramContactHandle: '@test_contact',
      telegramChannelHandle: '@test_news',
      phoneHref: 'tel:+998901234567',
    });
  });

  it.each(['https://t.me.evil.example/studio', 'https://t.me/share/url', 'https://t.me/user?text=x',
    'https://t.me/+private', 'https://t.me/JonBranding/', 'https://instagram.com/person'])(
    'keeps direct links away from channels, redirects and invalid accounts (%s)', telegramPersonal => {
      expect(mergeSiteContacts({ telegramPersonal }).telegramContactUrl).toBe(DEFAULT_CONTACTS.telegramContactUrl);
    },
  );

  it('uses known working destinations if Studio has the same account twice', () => {
    const merged = mergeSiteContacts({
      telegramPersonal: 'https://t.me/SalesTeam',
      telegramChannel: 'https://t.me/salesteam/',
    });
    expect(merged.telegramContactUrl).toBe(TELEGRAM_CONTACT_URL);
    expect(merged.telegramChannelUrl).toBe(TELEGRAM_CHANNEL_URL);
  });

  it('never treats a local phone number as a new international destination', () => {
    expect(mergeSiteContacts({ phone: '90 123 45 67' }).phoneE164).toBe(PHONE_E164);
    expect(mergeSiteContacts({ phone: '998901234567' }).phoneE164).toBe('+998901234567');
  });

  it('rejects private, malformed or unrelated fields', () => {
    expect(mergeSiteContacts({
      phone: 'Call +998 90 123 45 67', instagram: 'https://www.instagram.com/p/private/',
      telegramChannel: 'https://example.com/not-a-channel', linkedin: 'https://example.com/in/user',
    })).toEqual(DEFAULT_CONTACTS);
  });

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
