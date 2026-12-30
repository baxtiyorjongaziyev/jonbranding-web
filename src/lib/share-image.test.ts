import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Cloudflare `/images/*` ni faqat tayyor fayllardan beradi (wrangler.jsonc), route u yerda 404.
describe('share image', () => {
  it('og:image points at a real file in public/', () => {
    const url = readFileSync('src/app/[lang]/layout.tsx', 'utf8').match(/OG_IMAGE_URL = '([^']+)'/)?.[1];
    expect(url && existsSync(`public${url}`)).toBe(true);
  });
});
