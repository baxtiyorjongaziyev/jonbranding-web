import { webcrypto } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { attachIntakeSession } from './intake-session';
import { locales } from './i18n/locale';
import { createPdfKey, validPdfKey } from './pdf-access';
import { guardWebsiteRequest, type WebsiteGuardEnv } from './website-edge-guard';

const secret = 'synthetic-unit-test-key';
const now = Date.UTC(2026, 11, 25, 9);
const hours = (count: number) => count * 60 * 60 * 1000;
const limiter = { limit: async () => ({ success: true }) };
const env = {
  OISHA_SECRET_KEY: secret, JB_API_LIMIT: limiter, JB_FORM_LIMIT: limiter, JB_CONTACT_LIMIT: limiter,
  JB_LOGIN_LIMIT: limiter, JB_PAGE_LIMIT: limiter,
} as WebsiteGuardEnv;
const open = (path: string) =>
  guardWebsiteRequest(new Request(`https://jonbranding.uz${path}`, { headers: { 'cf-connecting-ip': '192.0.2.10' } }), env);

beforeEach(() => vi.stubGlobal('crypto', webcrypto));
afterEach(() => vi.unstubAllGlobals());

describe('PDF key', () => {
  it('works for a day and then expires', async () => {
    const key = await createPdfKey(secret, now);
    expect(await validPdfKey(key, secret, now)).toBe(true);
    expect(await validPdfKey(key, secret, now + hours(23))).toBe(true);
    expect(await validPdfKey(key, secret, now + hours(25))).toBe(false);
  });

  it('cannot be extended, guessed or reused with another secret', async () => {
    const [expires, sig] = (await createPdfKey(secret, now)).split('.');
    expect(await validPdfKey(`${Number(expires) + hours(24)}.${sig}`, secret, now)).toBe(false);
    expect(await validPdfKey(`${expires}.${'0'.repeat(64)}`, secret, now)).toBe(false);
    expect(await validPdfKey(`${expires}.${sig}`, 'another-key', now)).toBe(false);
    for (const junk of [null, '', 'x', `${expires}`, `.${sig}`]) expect(await validPdfKey(junk, secret, now)).toBe(false);
  });

  it('never opens anything when the secret is missing', async () => {
    expect(await createPdfKey(undefined, now)).toBe('');
    expect(await validPdfKey(await createPdfKey(secret, now), undefined, now)).toBe(false);
  });
});

describe('Lead magnet PDFs', () => {
  it.each([
    ['/magnets/nom-patent-uz.pdf', '/xizmatlar/neyming#patent-chek-list'],
    ['/magnets/neyming-ru.pdf', '/ru/xizmatlar/neyming#patent-chek-list'],
    ['/magnets/nom-patent-zh.pdf?k=1.2', '/zh/xizmatlar/neyming#patent-chek-list'],
    ['/magnets/%6eom-patent-uz.PDF', '/xizmatlar/neyming#patent-chek-list'],
    ['//magnets//nom-patent-en.pdf', '/en/xizmatlar/neyming#patent-chek-list'],
    ['/magnets/bosmaxona-uz.pdf', '/xizmatlar/qadoq-dizayni#bosmaxona-chek-list'],
    ['/magnets/bosmaxona-ru.pdf?k=1.2', '/ru/xizmatlar/qadoq-dizayni#bosmaxona-chek-list'],
  ])('sends a visitor without a key from %s to the form', async (path, form) => {
    const result = await open(path);
    expect(result).toBeInstanceOf(Response);
    expect((result as Response).status).toBe(302);
    expect((result as Response).headers.get('location')).toBe(form);
    expect((result as Response).headers.get('cache-control')).toBe('no-store');
  });

  it('opens with the key', async () => {
    expect(await open(`/magnets/nom-patent-uz.pdf?k=${await createPdfKey(secret)}`)).toBeInstanceOf(Request);
  });

  it('are all behind the lock, in every language', () => {
    const files = readdirSync('public', { recursive: true, encoding: 'utf8' }).map(file => file.replace(/\\/g, '/'));
    // checklists/: 2025-yildagi bo'sh namuna fayllar, hech qayerdan havola yo'q.
    const pdfs = files.filter(file => /\.pdf$/i.test(file) && !file.startsWith('checklists/')).sort();
    expect(pdfs).toEqual(locales.flatMap(lang => [`magnets/bosmaxona-${lang}.pdf`, `magnets/neyming-${lang}.pdf`, `magnets/nom-patent-${lang}.pdf`]).sort());
    for (const file of pdfs) expect(readFileSync(`public/${file}`).subarray(0, 5).toString()).toBe('%PDF-');
    // Worker faqat shu ro'yxatda chiqarib tashlanmagan manzillarni tekshiradi.
    expect(readFileSync('wrangler.jsonc', 'utf8')).not.toContain('!/magnets');
  });

  // /assets/* Worker'ga kirmaydi (wrangler run_worker_first), eski havolalarni statik qoida yo'naltiradi.
  it.each(locales)('old open addresses lead to the form in %s', lang => {
    const rules = readFileSync('public/_redirects', 'utf8').split('\n');
    const form = `${lang === 'uz' ? '' : `/${lang}`}/xizmatlar/neyming#patent-chek-list`;
    expect(rules).toContain(`/assets/neyming-${lang}.pdf ${form} 302`);
    expect(rules).toContain(`/assets/magnets/nom-patent-${lang}.pdf ${form} 302`);
  });

  it('do not disturb ordinary pages', async () => {
    expect(await open('/xizmatlar/neyming')).toBeInstanceOf(Request);
    expect(await open('/assets/magnets/nom-patent-muqova-uz.webp')).toBeInstanceOf(Request);
  });
});

it('the key also survives the real worker bundle', async () => {
  const { createRequire } = await import('node:module');
  const { runtimeSource } = createRequire(import.meta.url)('../../scripts/website-security-runtime.cjs');
  const runtime = new Function(`return ${runtimeSource()}`)() as { guardWebsiteRequest: typeof guardWebsiteRequest; attachIntakeSession: typeof attachIntakeSession };
  const request = (query: string) => new Request(`https://jonbranding.uz/magnets/nom-patent-uz.pdf${query}`);
  expect(((await runtime.guardWebsiteRequest(request(''), env)) as Response).status).toBe(302);
  expect(await runtime.guardWebsiteRequest(request(`?k=${await createPdfKey(secret)}`), env)).toBeInstanceOf(Request);
});
