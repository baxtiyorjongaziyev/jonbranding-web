import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const ROOT = process.cwd();

describe('SEO operational assets', () => {
  it('keeps public/llms.txt aligned with official company facts and all four locales', () => {
    const llms = readFileSync(path.join(ROOT, 'public/llms.txt'), 'utf8');

    expect(llms).not.toMatch(/\b9\+\s*yil\b|\b150\+\s*loyiha\b|\b500\+\s*mijoz\b/i);
    expect(llms).toContain('600+');
    expect(llms).toContain('1200+');
    expect(llms).toContain('2018');
    expect(llms).toContain('https://www.jonbranding.uz/xizmatlar/patent');
    expect(llms).toContain('https://www.jonbranding.uz/expert-tekshiruv');
    expect(llms).toContain('8 000 000');
    expect(llms).toContain('10 000 000');
    expect(llms).toContain('20 000 000');
    expect(llms).toContain('@baxtiyorjongaziyev');
    expect(llms).toContain('https://www.jonbranding.uz/feed.xml');
    expect(llms).toContain('https://www.jonbranding.uz/blog');
    expect(llms).toContain('https://www.jonbranding.uz/ru');
    expect(llms).toContain('https://www.jonbranding.uz/en');
    expect(llms).toContain('https://www.jonbranding.uz/zh');
  });

  it('runs the daily blog autopilot from Cloudflare cron with a quality gate', () => {
    const wrangler = readFileSync(path.join(ROOT, 'wrangler.jsonc'), 'utf8');
    expect(wrangler).toContain('"crons": ["0 4 * * *"]');
    const vercel = readFileSync(path.join(ROOT, 'vercel.json'), 'utf8');
    expect(vercel).not.toContain('/api/blog-agent');

    const runtime = readFileSync(path.join(ROOT, 'scripts/website-security-runtime.cjs'), 'utf8');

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
    expect(fetch).toHaveBeenCalledTimes(1);
    const request = fetch.mock.calls[0][0];
    expect(request.url).toBe('https://www.jonbranding.uz/api/blog-agent');
    expect(request.headers.get('authorization')).toBe('Bearer s');

    await worker.scheduled!({}, { CRON_SECRET: 's', BLOG_AUTOPILOT: 'off' }, ctx);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
