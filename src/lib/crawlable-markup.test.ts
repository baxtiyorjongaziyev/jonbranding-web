import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/** JavaScript ishlatmaydigan bot ham HTML'da ko'rishi kerak bo'lgan belgilar qo'riqchisi. */
const SRC = path.resolve(__dirname, '..');

const sources = fs
  .readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))
  .map((file) => ({ file: file.replaceAll('\\', '/'), code: fs.readFileSync(path.join(SRC, file), 'utf8') }));

const filesMatching = (pattern: RegExp) => sources.filter(({ code }) => pattern.test(code)).map(({ file }) => file);

describe('crawlable markup', () => {
  it('JSON-LD oddiy <script> bilan beriladi: next/script uni HTML\'ga yozmaydi', () => {
    expect(filesMatching(/type="application\/ld\+json"/).length).toBeGreaterThan(0);
    expect(filesMatching(/<\w*Script\b[^>]*application\/ld\+json/)).toEqual([]);
  });

  it('ichki sahifa havolasi /uz/... emas: getLocalizedPath ishlatiladi (aks holda 308)', () => {
    // `/${lang}` va `/${lang}/#...` (bosh sahifa) mustasno: /uz tanlangan tilni cookie'ga yozadi.
    expect(filesMatching(/(?:href=\{|\.(?:push|replace)\()\s*`\/\$\{(?:lang|safeLang|locale)\}\/[^#`]/)).toEqual([]);
  });
});
