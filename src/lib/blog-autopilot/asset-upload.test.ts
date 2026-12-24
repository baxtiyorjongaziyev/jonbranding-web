// @vitest-environment node
// Haqiqiy @sanity/client bilan: Node'da u faqat string, Buffer yoki stream qabul qiladi (Blob — xato).
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createClient } from '@sanity/client';
import { afterEach, describe, expect, it } from 'vitest';
import type { CoverWriter } from './cover';
import { uploadCover } from './cover';

let server: Server | undefined;
afterEach(() => server?.close());

describe('uploadCover', () => {
  it('sends the image bytes through the real Sanity client', async () => {
    let received = Buffer.alloc(0);
    let type: string | undefined;
    server = createServer((request, response) => {
      const chunks: Buffer[] = [];
      type = request.headers['content-type'];
      request.on('data', (chunk) => chunks.push(chunk));
      request.on('end', () => {
        received = Buffer.concat(chunks);
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify({ document: { _id: 'image-1' } }));
      });
    });
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const client = createClient({
      projectId: 'test',
      dataset: 'test',
      apiVersion: '2024-04-14',
      useCdn: false,
      token: 'test',
      apiHost: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
      useProjectHostname: false,
    });
    const bytes = new Uint8Array([255, 216, 255, 0, 10]);
    const asset = await uploadCover(client as unknown as CoverWriter, bytes, 'image/jpeg', 'logo-nima.jpg');
    expect(asset._id).toBe('image-1');
    expect([...received]).toEqual([...bytes]);
    expect(type).toBe('image/jpeg');
  });
});
