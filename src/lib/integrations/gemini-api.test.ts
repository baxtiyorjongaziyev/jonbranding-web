import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { analyzeCallAudio, parsePortfolioMetadata, parseReviewMetadata } from './gemini';
import { GEMINI_LITE_MODELS, GEMINI_MODELS, geminiGenerateContent } from './gemini-api';

const reply = (text: string) => Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
const modelsCalled = (mock: ReturnType<typeof vi.fn>) =>
  mock.mock.calls.map(([url]) => String(url).match(/models\/(.+):generateContent$/)?.[1]);

describe('geminiGenerateContent', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    vi.stubEnv('GEMINI_MODEL', '');
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it.each([404, 429, 500, 503])('%i da keyingi modelga oʻtadi', async (status) => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status })).mockResolvedValueOnce(reply('ok'));
    const data = await geminiGenerateContent({}, { apiKey: 'test-key' });
    expect(data.candidates?.[0]?.content?.parts?.[0]?.text).toBe('ok');
    expect(modelsCalled(fetchMock)).toEqual(GEMINI_MODELS.slice(0, 2));
  });

  it('timeout boʻlsa keyingi modelga oʻtadi', async () => {
    fetchMock.mockRejectedValueOnce(new DOMException('aborted', 'TimeoutError')).mockResolvedValueOnce(reply('ok'));
    const data = await geminiGenerateContent({}, { apiKey: 'test-key', timeoutMs: 10 });
    expect(data.candidates?.[0]?.content?.parts?.[0]?.text).toBe('ok');
    expect(modelsCalled(fetchMock)).toEqual(GEMINI_MODELS.slice(0, 2));
  });

  it.each([400, 403])('%i da boshqa modelni sinamaydi', async (status) => {
    fetchMock.mockResolvedValue(new Response('sabab', { status }));
    await expect(geminiGenerateContent({}, { apiKey: 'test-key' })).rejects.toThrow(`${status} — sabab`);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('hamma model yiqilsa har birining holatini aytadi', async () => {
    fetchMock.mockImplementation(async () => new Response(null, { status: 404 }));
    await expect(geminiGenerateContent({}, { apiKey: 'test-key' })).rejects.toThrow(
      GEMINI_MODELS.map((m) => `${m}: 404`).join(', '),
    );
  });

  it('GEMINI_MODEL birinchi sinaladi va takrorlanmaydi; kalit URL’da emas', async () => {
    vi.stubEnv('GEMINI_MODEL', ` ${GEMINI_MODELS[1]} `);
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 })).mockResolvedValueOnce(reply('ok'));
    await geminiGenerateContent({}, { apiKey: 'test-key' });
    expect(modelsCalled(fetchMock)).toEqual([GEMINI_MODELS[1], GEMINI_MODELS[0]]);
    expect(fetchMock.mock.calls[0][0]).not.toContain('test-key');
    expect(fetchMock.mock.calls[0][1].headers['x-goog-api-key']).toBe('test-key');
    expect(fetchMock.mock.calls[0][1].redirect).toBe('manual');
  });

  it('gemini.ts funksiyalari zaxira orqali ishlaydi', async () => {
    const run = async (call: () => Promise<unknown>, json: object) => {
      fetchMock.mockReset();
      fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 })).mockResolvedValueOnce(reply(JSON.stringify(json)));
      expect(await call()).toMatchObject(json);
      return modelsCalled(fetchMock);
    };
    expect(await run(() => analyzeCallAudio(Buffer.from('a')), { transcript: 't', category: 'Mijoz' })).toEqual(GEMINI_MODELS.slice(0, 2));
    expect(await run(() => parseReviewMetadata('matn'), { name: 'A' })).toEqual(GEMINI_MODELS.slice(0, 2));
    expect(await run(() => parsePortfolioMetadata('matn'), { title: 'T', category: 'naming' })).toEqual(GEMINI_LITE_MODELS.slice(0, 2));
  });
});
