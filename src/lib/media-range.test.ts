// @vitest-environment node
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';
import { serveMediaRange } from './media-range';

const url = 'https://jonbranding.uz/videos/testimonials/sherbek-muborak-davra.mp4';
const data = '0123456789';
const request = (range?: string, more: Record<string, string> = {}) =>
  new Request(url, { headers: { ...(range ? { range } : {}), ...more } });
function asset(hasLength = true) {
  const headers = new Headers({ 'Content-Type': 'video/mp4', ETag: '"original"' });
  if (hasLength) headers.set('Content-Length', String(data.length));
  return new Response(new ReadableStream({
    start(c) {
      for (const chunk of ['01','234','56','789']) c.enqueue(new TextEncoder().encode(chunk));
      c.close();
    },
  }), { headers });
}

describe('media responses for Safari and seeking', () => {
  it.each([
    ['bytes=0-1', '01', '0-1'],
    ['bytes=0-', data, '0-9'],
    ['bytes=4-7', '4567', '4-7'],
    ['bytes=8-', '89', '8-9'],
    ['bytes=7-15', '789', '7-9'],
    ['bytes=-3', '789', '7-9'],
  ])('streams %s across source chunks', async (range, bytes, span) => {
    const response = await serveMediaRange(request(range), asset());
    expect(response.status).toBe(206);
    expect(response.headers.get('accept-ranges')).toBe('bytes');
    expect(response.headers.get('content-length')).toBe(String(bytes.length));
    expect(response.headers.get('content-range')).toBe(`bytes ${span}/10`);
    expect(response.headers.get('etag')).toBe('"original"');
    expect(await response.text()).toBe(bytes);
  });
  it('also works without a length on the upstream binding', async () => {
    const response = await serveMediaRange(request('bytes=5-6'), asset(false));
    expect(response.status).toBe(206);
    expect(await response.text()).toBe('56');
  });
  it.each(['bytes=10-', 'bytes=9-7', 'bytes=-0'])('rejects unsatisfiable %s', async (range) => {
    const response = await serveMediaRange(request(range), asset());
    expect(response.status).toBe(416);
    expect(response.headers.get('content-range')).toBe('bytes */10');
    expect(await response.text()).toBe('');
  });
  it('preserves nonmedia, HEAD, missing files, whole files and stale validators', async () => {
    for (const req of [request(), request('bytes=-'), request('bytes=0-2,6-9'), request('bytes=1-', { 'If-Range': '"changed"' })]) {
      const res = await serveMediaRange(req, asset());
      expect(res.status).toBe(200);
      expect(await res.text()).toBe(data);
    }
    const head = await serveMediaRange(new Request(url, { method: 'HEAD' }), new Response(null, { headers: asset().headers }));
    expect(head.headers.get('accept-ranges')).toBe('bytes');
    expect(head.body).toBeNull();
    for (const res of [new Response('Not found', { status: 404 }), new Response('poster'), new Response('part', { status: 206 })]) {
      expect(await serveMediaRange(request('bytes=0-1'), res)).toBe(res);
    }
  });

  it('routes video and audio through the actual guarded worker entry', async () => {
    const { wrapperSource } = createRequire(import.meta.url)('../../scripts/website-security-runtime.cjs');
    const { parseConfigFileTextToJson } = await import('typescript');
    const routes = parseConfigFileTextToJson('wrangler.jsonc', readFileSync('wrangler.jsonc', 'utf-8')).config.assets.run_worker_first;
    expect(routes).not.toContain('!/videos/*');
    expect(routes).not.toContain('!/audio/*');
    const original = { fetch: vi.fn() };
    runInNewContext(wrapperSource('original'), {
      original, URL, Headers, Request, Response, ReadableStream, crypto, TextEncoder, TextDecoder,
      FixedLengthStream: TransformStreamShim, console, process: { env: {} },
    });
    for (const [path, type] of [['/audio/test.mp3','audio/mpeg'], ['/audio/test.ogg','audio/ogg'], ['/videos/agency/demo.mp4','video/mp4']]) {
      const media = asset();
      media.headers.set('content-type', type);
      const env = { ASSETS: { fetch: async () => media }, JB_PAGE_LIMIT: { limit: async () => ({ success: true }) } };
      const res = await original.fetch(new Request(new URL(path, url), { headers: { Range: 'bytes=2-6' } }), env, {});
      expect(res.status).toBe(206);
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('content-length')).toBe('5');
      expect(await res.text()).toBe('23456');
    }
  });
});

class TransformStreamShim extends TransformStream<Uint8Array, Uint8Array> {
  constructor(length: number) {
    super();
    expect(length).toBe(5);
  }
}
