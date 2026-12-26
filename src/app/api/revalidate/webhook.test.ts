// @vitest-environment node
import { readFileSync } from 'node:fs';
import { evaluate, parse } from 'groq-js';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { tag, path, info, error } = vi.hoisted(() => ({
  tag: vi.fn(), path: vi.fn(), info: vi.fn(), error: vi.fn(),
}));
vi.mock('next/cache', () => ({ revalidateTag: tag, revalidatePath: path }));
vi.mock('@/lib/logger', () => ({ logger: { info, error } }));

import { POST } from './route';
import { guardWebsiteRequest } from '@/lib/website-edge-guard';

const config = JSON.parse(readFileSync('docs/sanity-webhook.template.json', 'utf8'));
const filter = parse(config.rule.filter, { mode: 'delta' });
const projection = parse(config.rule.projection, { mode: 'delta' });
const TEST_SECRET = 'synthetic-webhook-test-only';
const INVALID_HEADERS: Record<string, string>[] = [
  {}, { authorization: 'Bearer wrong-test-value' },
  { 'sanity-webhook-signature': 'synthetic-signature-only' },
];
type Document = { _id: string; _type: string; slug?: { current: string }; title?: string };

const doc = (overrides: Partial<Document> = {}): Document => ({
  _id: 'webhook-test-only', _type: 'portfolio', slug: { current: 'webhook-test-only' }, ...overrides,
});

async function projectEvent(before: Document | null, after: Document | null) {
  const options = { root: after ?? before, before, after };
  if (!(await (await evaluate(filter, options)).get())) return null;
  return (await evaluate(projection, options)).get();
}

function request(body: unknown, headers: Record<string, string> = { authorization: `Bearer ${TEST_SECRET}` }) {
  return new NextRequest('http://localhost/api/revalidate', {
    method: 'POST', headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv('REVALIDATE_SECRET', TEST_SECRET);
  vi.stubEnv('CRON_SECRET', '');
  vi.stubEnv('AMOCRM_CRON_SECRET', '');
});
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });

describe('prepared Sanity webhook configuration', () => {
  it('is disabled, contains no real credential, and selects published create/update/delete events', () => {
    expect(config).toMatchObject({
      type: 'document', dataset: 'production', url: 'https://jonbranding.uz/api/revalidate',
      httpMethod: 'POST', apiVersion: 'v2025-02-19', includeDrafts: false,
      includeAllVersions: false, isDisabledByUser: true, secret: null,
      headers: { Authorization: 'Bearer <REVALIDATE_SECRET>' },
    });
    expect(config.rule.on).toEqual(['create', 'update', 'delete']);
  });

  it.each([
    ['publish', null, doc()],
    ['republish edited content', doc({ title: 'TEST v1' }), doc({ title: 'TEST v2' })],
    ['change slug', doc(), doc({ slug: { current: 'webhook-test-renamed' } })],
    ['unpublish/delete', doc(), null],
  ])('%s projects into one portfolio tag invalidation', async (_name, before, after) => {
    const payload = await projectEvent(before, after);
    expect(payload).toEqual({ _type: 'portfolio', slug: (after ?? before)!.slug!.current });
    const response = await POST(request(payload));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, tags: ['sanity:portfolio'], paths: [] });
    expect(tag.mock.calls).toEqual([['sanity:portfolio', { expire: 0 }]]);
    expect(path).not.toHaveBeenCalled();
  });

  it.each(['drafts.webhook-test-only', 'versions.release.webhook-test-only'])(
    'does not invalidate for unpublished document %s', async (_id) => {
      for (const [before, after] of [[null, doc({ _id })], [doc({ _id }), doc({ _id })], [doc({ _id }), null]]) {
        expect(await projectEvent(before, after)).toBeNull();
      }
      expect(tag).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['portfolio', 'sanity:portfolio'], ['post', 'sanity:post'],
    ['testimonial', 'sanity:testimonials'], ['comparison', 'sanity:comparisons'],
    ['brand', 'sanity:brands'], ['siteSettings', 'sanity:settings'],
  ])('covers all three operations for %s, including documents without slug', async (_type, expectedTag) => {
    const document = doc({ _type, slug: undefined });
    for (const [before, after] of [[null, document], [document, document], [document, null]]) {
      tag.mockClear();
      const payload = await projectEvent(before, after);
      expect(payload).toEqual({ _type, slug: null });
      expect((await POST(request(payload))).status).toBe(200);
      expect(tag.mock.calls).toEqual([[expectedTag, expectedTag === 'sanity:portfolio' ? { expire: 0 } : 'max']]);
      expect(path).not.toHaveBeenCalled();
    }
  });

  it('ignores asset and unsupported type changes', async () => {
    for (const _type of ['sanity.imageAsset', 'sanity.fileAsset', 'unrelated-test-type']) {
      expect(await projectEvent(null, doc({ _type }))).toBeNull();
      expect(await projectEvent(doc({ _type }), null)).toBeNull();
    }
  });

  it('allows duplicate delivery without a path fan-out', async () => {
    const payload = await projectEvent(null, doc());
    for (let i = 0; i < 2; i++) expect((await POST(request(payload))).status).toBe(200);
    expect(tag.mock.calls).toEqual([['sanity:portfolio', { expire: 0 }], ['sanity:portfolio', { expire: 0 }]]);
    expect(path).not.toHaveBeenCalled();
  });
});

describe('webhook authentication and failure contracts', () => {
  it.each(INVALID_HEADERS)('rejects missing/wrong authentication before invalidation: %j', async (headers) => {
    expect((await POST(request({ _type: 'portfolio' }, headers))).status).toBe(401);
    expect(tag).not.toHaveBeenCalled();
    expect(path).not.toHaveBeenCalled();
  });

  it('fails closed if no server secret is configured', async () => {
    vi.stubEnv('REVALIDATE_SECRET', '');
    expect((await POST(request({ _type: 'portfolio' }))).status).toBe(401);
    expect(tag).not.toHaveBeenCalled();
  });

  it('accepts the supported alternative webhook secret header', async () => {
    const res = await POST(request({ _type: 'portfolio' }, { 'x-sanity-webhook-secret': TEST_SECRET }));
    expect(res.status).toBe(200);
    expect(tag.mock.calls).toEqual([['sanity:portfolio', { expire: 0 }]]);
  });

  it('returns 400 for malformed JSON without invalidating', async () => {
    expect((await POST(request('{'))).status).toBe(400);
    expect(tag).not.toHaveBeenCalled();
    expect(path).not.toHaveBeenCalled();
  });

  it('returns 500 on cache failure so delivery is not reported as successful', async () => {
    tag.mockImplementationOnce(() => { throw new Error('synthetic cache failure'); });
    const res = await POST(request({ _type: 'portfolio' }));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ ok: false, error: 'Revalidation failed' });
    expect(path).not.toHaveBeenCalled();
  });
});

describe('Cloudflare application guard to route contract', () => {
  it.each(['create', 'update', 'delete'])('accepts an authenticated %s without a browser cookie or Origin', async (operation) => {
    const document = doc();
    const payload = await projectEvent(operation === 'create' ? null : document, operation === 'delete' ? null : document);
    const limiter = { limit: vi.fn(async () => ({ success: true })) };
    const checked = await guardWebsiteRequest(request(payload), {
      REVALIDATE_SECRET: TEST_SECRET,
      JB_API_LIMIT: limiter, JB_FORM_LIMIT: limiter, JB_CONTACT_LIMIT: limiter,
      JB_LOGIN_LIMIT: limiter, JB_PAGE_LIMIT: limiter,
    });
    expect(checked).toBeInstanceOf(Request);
    if (!(checked instanceof Request)) throw new Error('Synthetic webhook was rejected by the guard');
    const res = await POST(new NextRequest(checked));
    expect(res.status).toBe(200);
    expect(tag.mock.calls).toEqual([['sanity:portfolio', { expire: 0 }]]);
    expect(path).not.toHaveBeenCalled();
  });
});
