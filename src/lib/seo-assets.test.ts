import { GET as llmsText } from '@/app/llms.txt/route';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/sanity/lib/client', () => ({
  SANITY_TAGS: { all: 'all', settings: 'settings' },
  sanityFetch: vi.fn(async () => null),
}));

const ROOT = process.cwd();

describe('SEO operational assets', () => {
  it('keeps /llms.txt aligned with official company facts and all four locales', async () => {
    const response = await llmsText();
    expect(response.headers.get('content-type')).toContain('text/plain');
    const llms = await response.text();
    expect(llms).not.toContain('{rate:');
    expect(llms).not.toContain('{contact:');

    expect(llms).not.toMatch(/\b9\+\s*yil\b|\b150\+\s*loyiha\b|\b500\+\s*mijoz\b/i);
    expect(llms).toContain('600+');
    expect(llms).toContain('1200+');
    expect(llms).toContain('2018');
    expect(llms).toContain('https://www.jonbranding.uz/xizmatlar/patent');
    expect(llms).toContain('https://www.jonbranding.uz/expert-tekshiruv');
    expect(llms).toContain('8 000 000');
    expect(llms).toContain('10 000 000');
    expect(llms).toContain('22 000 000');
    expect(llms).toContain('@baxtiyorjongaziyev');
    expect(llms).toContain('https://www.jonbranding.uz/feed.xml');
    expect(llms).toContain('https://www.jonbranding.uz/blog');
    expect(llms).toContain('https://www.jonbranding.uz/ru');
    expect(llms).toContain('https://www.jonbranding.uz/en');
    expect(llms).toContain('https://www.jonbranding.uz/zh');
  });

  it('runs the daily blog autopilot from Cloudflare cron with a quality gate', () => {
    const wrangler = readFileSync(path.join(ROOT, 'wrangler.jsonc'), 'utf8');
    expect(wrangler).toContain('"crons": ["0 4,6,8 * * *"]');
    const vercel = readFileSync(path.join(ROOT, 'vercel.json'), 'utf8');
    expect(vercel).not.toContain('/api/blog-agent');


    const blogAgentSource = readFileSync(path.join(ROOT, 'src/app/api/blog-agent/route.ts'), 'utf8');
    expect(blogAgentSource).toContain('checkArticleQuality');
    expect(blogAgentSource).toContain('drafts.${id}');
    expect(blogAgentSource).toContain('BLOG_AUTOPILOT');
  });

  it('scheduled handler dispatches the blog-agent request through the worker', async () => {
    const { wrapperSource } = createRequire(import.meta.url)('../../scripts/website-security-runtime.cjs');
    const fetch = vi.fn(async (_request: Request) => new Response("ok"));
    const worker: { fetch: typeof fetch; scheduled?: (c: unknown, e: unknown, x: unknown) => Promise<void> } = { fetch };
    new Function('o', wrapperSource('o'))(worker);
    const limiter = { limit: async () => ({ success: true }) };
    const waits: Promise<unknown>[] = [];
    const ctx = { waitUntil: (p: Promise<unknown>) => waits.push(p) };
    vi.spyOn(console, 'log').mockImplementation(() => undefined);

    await worker.scheduled!({}, { CRON_SECRET: 's', JB_API_LIMIT: limiter, JB_PAGE_LIMIT: limiter }, ctx);
    await Promise.all(waits);
    expect(fetch.mock.calls.map((c) => c[0].url)).toEqual([
      'https://www.jonbranding.uz/api/blog-agent',
      'https://www.jonbranding.uz/api/linkedin-agent',
    ]);
    expect(fetch.mock.calls[0][0].headers.get('authorization')).toBe('Bearer s');

    await worker.scheduled!({}, { CRON_SECRET: 's', BLOG_AUTOPILOT: 'off', LINKEDIN_AUTOPILOT: 'off' }, ctx);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
