import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Egasining uslub qoidasi (docs/NARXLAR.md, 7-bo'lim): o'zbekcha matnda "yaratish" va "javon"
 * ishlatilmaydi. O'rniga: qurish, ishlab chiqish, tayyorlash, chizish; rasta, polka.
 * Slug (`brend-yaratish`) va qidiruv kalit so'zlari (`keywords`) bundan mustasno.
 */
const BANNED = /(?<![\w-])(yarat|javon)[a-z]*/gi;
const root = process.cwd();
const filesIn = (dir: string, pattern: RegExp) => readdirSync(join(root, dir)).filter((name) => pattern.test(name)).map((name) => `${dir}/${name}`);

const FILES = [
  'src/locales/uz.json',
  'src/locales/posm-uz.json',
  'src/locales/solutions/sectors/uz.json',
  'src/locales/resources/shelf.json',
  'src/locales/resources/print-check.json',
  'src/locales/resources/print-check-pdf.json',
  'src/lib/sales-content/uz.ts',
  'src/lib/pricing.ts',
  'src/lib/diagnostics.ts',
  'src/lib/seo.ts',
  'src/lib/blog-markdown-index.json',
  'src/app/[lang]/brand-strategy/content.json',
  'src/app/[lang]/uslub-test/page.tsx',
  'src/app/[lang]/portfolio/page.tsx',
  'src/app/[lang]/terms/page.tsx',
  ...filesIn('src/lib/service-pages', /(?<!\.test)\.ts$/),
  ...filesIn('src/posts/uz', /\.md$/),
];

/** Izoh, `keywords` va slug'larni olib tashlaydi: ular o'quvchiga ko'rinmaydi. */
const visibleText = (source: string) => source
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s*\/\/.*$/gm, '')
  .replace(/"keywords":\s*(\[[^\]]*\]|"[^"]*")/g, '');

describe("o'zbekcha sayt matni", () => {
  it.each(FILES)('%s: "yaratish" va "javon" yo\'q', (file) => {
    expect(visibleText(readFileSync(join(root, file), 'utf8')).match(BANNED) ?? []).toEqual([]);
  });
});
