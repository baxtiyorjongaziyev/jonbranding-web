import { describe, expect, it, vi } from 'vitest';

// Cloudflare Workers'dagi holat: fayl tizimi yo'q.
vi.mock('node:fs', async (orig) => {
  const real = await orig<typeof import('node:fs')>();
  const fail = () => {
    throw Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
  };
  const mocked = { ...real, readdirSync: fail, readFileSync: fail, existsSync: () => false };
  return { ...mocked, default: mocked };
});

describe('blog posts without a filesystem (Cloudflare Workers)', () => {
  it('serves markdown posts from the bundled content', async () => {
    const { getPostData } = await import('./blog-posts');
    const post = await getPostData('uz', 'packaging-dizayni-sirlari');
    expect(post?.title).toBeTruthy();
    expect(post?.htmlContent).toContain('MIRO');
    expect(await getPostData('uz', 'yoq-maqola')).toBeNull();
  });
});
