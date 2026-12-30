import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Cloudflare `run_worker_first` dan chiqarilgan yo'llar (wrangler.jsonc) faqat tayyor
// fayldan beriladi: u yerdagi route jonli saytda 404 bo'ladi.
describe('share image', () => {
  it('og:image is a public file or a route the Worker can reach', () => {
    const url = readFileSync('src/app/[lang]/layout.tsx', 'utf8').match(/OG_IMAGE_URL = '([^']+)'/)?.[1] ?? '';
    if (existsSync(`public${url}`)) return;
    expect(existsSync(`src/app${url}/route.ts`)).toBe(true);
    const assetOnly = [...readFileSync('wrangler.jsonc', 'utf8').matchAll(/"!(\/[^"*]+)\*?"/g)].map(m => m[1]);
    expect(assetOnly.length).toBeGreaterThan(0);
    expect(assetOnly.some(prefix => url.startsWith(prefix))).toBe(false);
  });
});
