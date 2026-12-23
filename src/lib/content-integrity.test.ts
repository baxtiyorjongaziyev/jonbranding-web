import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FABRICATED_CLIENTS } from '@/lib/fabricated-clients';
import { getPortfolioFallback, type PortfolioProject } from '@/lib/portfolio-fallbacks';
import uz from '@/locales/uz.json';
import ru from '@/locales/ru.json';
import en from '@/locales/en.json';
import zh from '@/locales/zh.json';

// To'qima mijozlar ro'yxati: src/lib/fabricated-clients.ts (o'zi tekshiruvdan chetda).

const SRC_DIR = path.resolve(process.cwd(), 'src');
const SELF = [
  path.resolve(process.cwd(), 'src/lib/content-integrity.test.ts'),
  path.resolve(process.cwd(), 'src/lib/fabricated-clients.ts'),
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(tsx?|json|md)$/.test(name) && !SELF.includes(full) ? [full] : [];
  });
}

describe('content integrity', () => {
  it('does not show fabricated clients or results anywhere in the site source', () => {
    const hits = sourceFiles(SRC_DIR).flatMap((file) => {
      const text = readFileSync(file, 'utf8').toLowerCase();
      return FABRICATED_CLIENTS.filter((name) => text.includes(name.toLowerCase())).map(
        (name) => `${path.relative(SRC_DIR, file)}: ${name}`,
      );
    });
    expect(hits).toEqual([]);
  }, 30_000);

  // Manbasi topilmagan reyting va foizlar — egasi olib tashlashni so'radi (2026-12-23).
  it('does not bring back rankings and statistics that have no source', () => {
    const RETIRED = ['Runet Rating', 'Jon Top 100', 'UZ Branding Top', '87% mijoz', 'sotuvlarining 80%', '90% bizneslar', 'xaridorlarning 70%'];
    const hits = sourceFiles(SRC_DIR).flatMap((file) => {
      const text = readFileSync(file, 'utf8');
      return RETIRED.filter((claim) => text.includes(claim)).map((claim) => `${path.relative(SRC_DIR, file)}: ${claim}`);
    });
    expect(hits).toEqual([]);
  }, 30_000);

  // Oldin/Keyin keyslaridagi raqamlar (+178%, 4.2x ROAS, Top-3 ...) tasdiqlanmagan edi —
  // egasi olib tashlashni so'radi. Keys natijasi faqat haqiqiy ma'lumot bilan qaytadi.
  const NUMERIC_CLAIM = /\d+(?:[.,]\d+)?\s*(?:%|x\b|barobar|раз|倍)|ROAS|\bTop-?3\b|Топ-3|前3/i;

  it.each(['uz', 'ru', 'en', 'zh'])('portfolio fallback cases carry no unverified numbers (%s)', (lang) => {
    const projects = getPortfolioFallback(lang) as PortfolioProject[];
    const hits = projects.flatMap((project) => [
      ...(project.results ?? []).map((r) => `${project.slug} results: ${r.metric} ${r.value}`),
      ...project.body
        .filter((b) => NUMERIC_CLAIM.test(b.paragraph))
        .map((b) => `${project.slug} body: ${b.heading}`),
    ]);
    expect(hits).toEqual([]);
  });

  // Beyaz: saytdagi sher belgisi eski variant edi, mijoz tasdiqlagan yakuniy logo emas —
  // egasi olib tashlatdi (2026-12-15). Tasdiqlangan versiya faqat Sanity orqali qaytadi.
  it.each(['uz', 'ru', 'en', 'zh'])('the retired Beyaz case is not in the fallback list (%s)', (lang) => {
    expect(getPortfolioFallback(lang, 'beyaz')).toBeNull();
  });

  it('the before/after block shows no metric cards in any language', () => {
    for (const dict of [uz, ru, en, zh]) {
      expect(dict.beforeAfter).not.toHaveProperty('proofCards');
    }
    const block = readFileSync(path.join(SRC_DIR, 'components/sections/before-after.tsx'), 'utf8');
    expect(block).not.toMatch(/['"]\+?\d+(?:\.\d+)?(?:%|x)['"]/);
  });
});
