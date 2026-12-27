import { afterEach, expect, it, vi } from 'vitest';
import { generateKeyPairSync } from 'node:crypto';
import { portfolioQueue } from './portfolio-queue';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('uses Worker-compatible manual redirects and rejects a redirected Firestore query', async () => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  vi.stubEnv('PORTFOLIO_FIREBASE_JSON', JSON.stringify({
    client_email: 'portfolio-queue-worker@jonbranding-85662071-ea38e.iam.gserviceaccount.com',
    private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
  }));
  const redirects: Array<RequestRedirect | undefined> = [];
  vi.stubGlobal('fetch', async (_url: string, options: RequestInit) => {
    redirects.push(options.redirect);
    return redirects.length === 1
      ? Response.json({ access_token: 'test' })
      : new Response(null, { status: 302 });
  });
  const queue = await portfolioQueue();
  await expect(queue.pending()).rejects.toThrow('Portfolio queue query 302');
  expect(redirects).toEqual(['manual', 'manual']);
});
