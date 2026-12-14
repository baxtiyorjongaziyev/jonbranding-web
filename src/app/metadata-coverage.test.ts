import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { describe, it, expect } from 'vitest';

/**
 * SEO qo'riqchisi: [lang] ostidagi har bir sahifa metama'lumotga ega bo'lishi shart —
 * o'zida yoki [lang] gacha bo'lgan biror layout.tsx da (`generateMetadata` / `metadata`).
 * Indekslanadigan sahifa (noindex emas, redirect emas) canonical (`alternates`) ham beradi.
 * Yangi sahifa qo'shilsa va bu shartlar bajarilmasa, CI yiqiladi.
 */
const LANG_DIR = join(__dirname, '[lang]');
const HAS_META = /export\s+(async\s+)?function\s+generateMetadata|export\s+const\s+metadata\b/;
// Faqat haqiqiy canonical: `canonical:` kaliti yoki getPageAlternates(...) chaqiruvi (u canonical qaytaradi).
// Importdagi nom yoki faqat `languages` li alternates yetmaydi.
const HAS_CANONICAL = /\bcanonical\s*[:,}]|\bgetPageAlternates\s*\(/;
const stripImports = (src: string) => src.replace(/^\s*import[\s\S]*?from\s+['"][^'"]+['"];?/gm, '');
const NOINDEX = /index:\s*false/;
const REDIRECT_ONLY = /\b(redirect|permanentRedirect)\(/;

function findPages(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return findPages(p);
    return name === 'page.tsx' ? [p] : [];
  });
}

/** Sahifadan [lang] gacha: page.tsx va har bir layout.tsx matni (yaqinidan boshlab). */
function metaSources(page: string): string[] {
  const sources = [stripImports(readFileSync(page, 'utf8'))];
  let dir = dirname(page);
  // Ildiz [lang]/layout.tsx umumiy shablon — hisobga olinmaydi, sahifa o'zinikini berishi kerak.
  while (dir !== LANG_DIR && dir.startsWith(LANG_DIR)) {
    const layout = join(dir, 'layout.tsx');
    if (existsSync(layout)) sources.push(stripImports(readFileSync(layout, 'utf8')));
    dir = dirname(dir);
  }
  return sources;
}

const pages = findPages(LANG_DIR);

describe('metadata coverage', () => {
  it('sahifalar topildi', () => {
    expect(pages.length).toBeGreaterThan(20);
  });

  it.each(pages.map((p) => [relative(LANG_DIR, p), p]))('%s metama\'lumotga ega', (_name, page) => {
    const src = readFileSync(page, 'utf8');
    if (REDIRECT_ONLY.test(src) && src.length < 800) return;
    // Next sahifa va layout metama'lumotini birlashtiradi — shartlarni hammasi bo'yicha tekshiramiz.
    const withMeta = metaSources(page).filter((s) => HAS_META.test(s));
    expect(withMeta.length, 'generateMetadata yoki metadata yo\'q').toBeGreaterThan(0);
    if (withMeta.some((s) => NOINDEX.test(s))) return;
    expect(withMeta.some((s) => HAS_CANONICAL.test(s)), 'indekslanadigan sahifada alternates (canonical) yo\'q').toBe(true);
  });
});
