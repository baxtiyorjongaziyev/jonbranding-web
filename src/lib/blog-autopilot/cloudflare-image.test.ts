import { afterEach, describe, expect, it, vi } from 'vitest';
import { CLOUDFLARE_COVER_MODELS, drawWithCloudflare } from './cloudflare-image';

const credentials = { accountId: 'acc-1', token: 'secret-token' };
const free = () => Response.json({ success: true, result: [], result_info: { total_count: 0 } });
afterEach(() => vi.unstubAllGlobals());

describe('drawWithCloudflare', () => {
  it('sends the prompt and size as a form and returns the image bytes', async () => {
    const fetchMock = vi.fn(async (url: string, _init: RequestInit) => url.endsWith('/subscriptions') ? free() : Response.json({ result: { image: btoa('JPEG') } }));
    vi.stubGlobal('fetch', fetchMock);
    const bytes = await drawWithCloudflare('a blue notebook', CLOUDFLARE_COVER_MODELS['9b'], credentials);
    expect(new TextDecoder().decode(bytes)).toBe('JPEG');
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toBe('https://api.cloudflare.com/client/v4/accounts/acc-1/ai/run/@cf/black-forest-labs/flux-2-klein-9b');
    const form = init.body as FormData;
    expect([form.get('prompt'), form.get('width'), form.get('height')]).toEqual(['a blue notebook', '1344', '768']);
  });

  it('reports the reason without the account id or the token', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url.endsWith('/subscriptions') ? free() : Response.json({ errors: [{ code: 10000, message: 'Authentication error acc-1' }] }, { status: 403 })));
    const error = await drawWithCloudflare('x', CLOUDFLARE_COVER_MODELS['4b'], credentials).catch((e: Error) => e);
    expect((error as Error).message).toBe('Cloudflare AI 403: 10000 Authentication error ***');
  });

  it('fails when the answer has no image', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url.endsWith('/subscriptions') ? free() : Response.json({ result: {} })));
    await expect(drawWithCloudflare('x', CLOUDFLARE_COVER_MODELS['4b'], credentials)).rejects.toThrow("rasm yo'q");
  });

  it.each([
    { success: true, result: [{ rate_plan: { id: 'workers_paid' } }] },
    { success: true, result: [{ rate_plan: { id: 'PARTNERS_WORKERS_ENT' } }] },
    { success: true, result: [{}] },
    { success: true, result: [], result_info: { total_count: 2 } },
    { success: false, result: [] },
    { result: [] },
  ])('never sends an inference request when free billing cannot be proven: %j', async (body) => {
    const fetchMock = vi.fn(async (_url: string) => Response.json(body));
    vi.stubGlobal('fetch', fetchMock);
    await expect(drawWithCloudflare('x', CLOUDFLARE_COVER_MODELS['4b'], credentials)).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('/subscriptions');
  });

  it('stops on quota exhaustion without retrying or switching models', async () => {
    const fetchMock = vi.fn(async (url: string) => url.endsWith('/subscriptions') ? free() : Response.json({ errors: [{ message: 'daily neurons exceeded' }] }, { status: 429 }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(drawWithCloudflare('x', CLOUDFLARE_COVER_MODELS['4b'], credentials)).rejects.toThrow('429');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toContain('flux-2-klein-4b');
  });
});
