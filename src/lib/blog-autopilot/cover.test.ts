import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TOPIC_CLUSTERS } from './topics';
import { attachCover, backfillCovers, buildCoverPrompt, COVER_MODELS, LOGO_SURFACE, decodeBase64, generateCoverImage, OPENAI_COVER_MODELS } from './cover';

const PIXEL = 'aGVsbG8='; // "hello"
const okBody = { steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'image', data: PIXEL, mime_type: 'image/jpeg' }] }] };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function fakeWriter(posts: Array<{ _id: string; title: string; slug: string }>) {
  const patches: Array<{ id: string; value: Record<string, unknown> }> = [];
  const uploads: string[] = [];
  return {
    patches,
    uploads,
    fetch: vi.fn(async (query: string) => (query.startsWith('count(') ? posts.length : posts)) as never,
    assets: {
      upload: vi.fn(async (_type: 'image', _body: Buffer, options: { filename: string }) => {
        uploads.push(options.filename);
        return { _id: `image-${uploads.length}` };
      }),
    },
    patch: (id: string) => ({ set: (value: Record<string, unknown>) => ({ commit: async () => { patches.push({ id, value }); } }) }),
  };
}

describe('blog cover generation', () => {
  beforeEach(() => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    vi.stubEnv('BLOG_COVER_MODEL', '');
    vi.stubEnv('OPENAI_API_KEY', '');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('asks for a real photograph with no text or people, in the brand palette', () => {
    const prompt = buildCoverPrompt({ title: 'Qadoq dizayni', relatedService: '/xizmatlar/qadoq-dizayni' });
    expect(prompt).toContain('"Qadoq dizayni"');
    expect(prompt).toMatch(/product packages/);
    expect(prompt).toMatch(/no text, letters, numbers, logos/i);
    expect(prompt).toMatch(/No people, faces or hands/);
    expect(prompt).toMatch(/cobalt blue/);
  });

  it('has its own scene for every autopilot cluster', () => {
    const general = buildCoverPrompt({ title: 'x' });
    for (const cluster of TOPIC_CLUSTERS) {
      const prompt = buildCoverPrompt({ title: 'x', relatedService: cluster.serviceHref });
      expect(prompt, cluster.id).not.toBe(general);
      // Har sahnada logo uchun bitta bo'sh ko'k yuza bo'lsin (cover-logo.ts uni qidiradi).
      expect(prompt.match(/Scene: (.*?)\. A real photograph/)?.[1], cluster.id).toMatch(/cobalt blue/);
      expect(prompt).toContain(LOGO_SURFACE);
    }
  });

  it('decodes base64 to bytes', () => {
    expect(Array.from(decodeBase64(PIXEL))).toEqual([104, 101, 108, 108, 111]);
  });

  it('reads the image from the model_output step', async () => {
    const fetchMock = vi.fn(async () => json(okBody));
    vi.stubGlobal('fetch', fetchMock);
    const image = await generateCoverImage('prompt');
    expect(image).toMatchObject({ mimeType: 'image/jpeg', model: COVER_MODELS[0] });
    expect(image.bytes.length).toBe(5);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/interactions');
    expect(JSON.parse(String(init.body)).response_format).toMatchObject({ type: 'image', aspect_ratio: '16:9' });
  });

  it('falls back to the next model on 404 and stops on a billing error', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(json({}, 404)).mockResolvedValueOnce(json(okBody));
    vi.stubGlobal('fetch', fetchMock);
    expect((await generateCoverImage('prompt')).model).toBe(COVER_MODELS[1]);

    const denied = vi.fn(async () => json({ error: 'billing' }, 403));
    vi.stubGlobal('fetch', denied);
    await expect(generateCoverImage('prompt')).rejects.toThrow(/403/);
    expect(denied).toHaveBeenCalledTimes(1);
  });

  it('prefers the ChatGPT image model when an OpenAI key is set, with Gemini as backup', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test');
    const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
    const mock = vi.fn(async (url: string, init: RequestInit) => {
      calls.push({ url, body: JSON.parse(String(init.body)) });
      if (new URL(url).hostname === 'api.openai.com') {
        return new Response(JSON.stringify({ output_format: 'jpeg', data: [{ b64_json: 'AQID' }] }), { status: 200 });
      }
      return new Response('{}', { status: 500 });
    });
    vi.stubGlobal('fetch', mock);
    const image = await generateCoverImage('prompt');
    expect(image.model).toBe(OPENAI_COVER_MODELS[0]);
    expect(image.mimeType).toBe('image/jpeg');
    expect([...image.bytes]).toEqual([1, 2, 3]);
    expect(calls).toHaveLength(1);
    expect(calls[0].body).toMatchObject({ size: '1536x1024', output_format: 'jpeg' });

    // OpenAI to'lov xatosi bersa — Gemini'ga o'tadi.
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        new URL(url).hostname === 'api.openai.com'
          ? new Response('billing', { status: 403 })
          : new Response(
              JSON.stringify({ steps: [{ type: 'model_output', content: [{ type: 'image', data: 'AQID', mime_type: 'image/jpeg' }] }] }),
              { status: 200 },
            ),
      ),
    );
    expect((await generateCoverImage('prompt')).model).toBe(COVER_MODELS[0]);
  });

  it('uploads the cover and sets coverImage on the post', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(okBody)));
    const writer = fakeWriter([]);
    await attachCover(writer, { _id: 'p1', title: 'Logotip', slug: 'logotip' });
    expect(writer.uploads).toEqual(['blog-cover-logotip.jpg']);
    expect(writer.patches[0]).toMatchObject({ id: 'p1', value: { coverImage: { _type: 'image', asset: { _ref: 'image-1' } } } });
  });

  it('backfills posts and stops at the first failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(json(okBody)).mockResolvedValue(json({}, 403)));
    const writer = fakeWriter([
      { _id: 'a', title: 'A', slug: 'a' },
      { _id: 'b', title: 'B', slug: 'b' },
      { _id: 'c', title: 'C', slug: 'c' },
    ]);
    const result = await backfillCovers(writer, 3);
    expect(result.done).toEqual(['a']);
    expect(result.failed.map((f) => f.slug)).toEqual(['b']);
    expect(result.remaining).toBe(2);
  });
});
