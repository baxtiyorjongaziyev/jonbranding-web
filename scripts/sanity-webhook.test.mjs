// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { manageWebhook } from './sanity-webhook.mjs';

const template = JSON.parse(readFileSync('docs/sanity-webhook.template.json', 'utf8'));
const env = { SANITY_TOKEN: 'synthetic-sanity', REVALIDATE_SECRET: 'synthetic-worker' };
const ok = { ok: true, tags: ['sanity:portfolio'], paths: [] };
const record = { ...template, id: 'only', isDisabledByUser: false, isDisabled: false,
  headers: { Authorization: 'Bearer ' + env.REVALIDATE_SECRET } };

function fake(...responses) {
  return vi.fn(async (url, init) => {
    expect(init.redirect).toBe('error');
    expect(init.headers.Authorization).toBe('Bearer ' + (url === template.url ? env.REVALIDATE_SECRET : env.SANITY_TOKEN));
    const value = responses.shift();
    if (value instanceof Response) return value;
    return Response.json(value);
  });
}

describe('Sanity webhook operator', () => {
  it('uses only GET by default and returns no configuration or response bodies', async () => {
    const send = fake([record], [{ resultCode: 200, resultBody: env.SANITY_TOKEN }]);
    expect(await manageWebhook('status', env, send)).toEqual({
      found: true, active: true, matches: true, recentHttp: [200], delivered: 1,
    });
    expect(send.mock.calls.every(([, init]) => init.method === 'GET')).toBe(true);
  });

  it('checks the Worker before creating a paused webhook, activates and reads it back', async () => {
    const send = fake([], ok, { ...template, id: 'only', isDisabled: true }, record, record);
    expect(await manageWebhook('activate', env, send)).toEqual({ active: true, preflight: true, created: true });
    expect(send.mock.calls.map(([, init]) => init.method)).toEqual(['GET', 'POST', 'POST', 'PATCH', 'GET']);
    expect(JSON.parse(send.mock.calls[2][1].body)).toMatchObject({ headers: record.headers, isDisabledByUser: true });
    expect(JSON.parse(send.mock.calls[3][1].body)).toMatchObject({ isDisabledByUser: false });
  });

  it('is idempotent for the same enabled webhook', async () => {
    const send = fake([record], ok, record);
    expect((await manageWebhook('activate', env, send)).created).toBe(false);
    expect(send.mock.calls.map(([, init]) => init.method)).toEqual(['GET', 'POST', 'GET']);
  });

  it('leaves conflicting integrations untouched, including equivalent hosts', async () => {
    for (const existing of [[record, { ...record, url: 'https://www.jonbranding.uz/api/revalidate' }],
      [{ ...record, name: 'unrelated' }], [{ ...record, dataset: '*' }]]) {
      const send = fake(existing);
      await expect(manageWebhook('activate', env, send)).rejects.toThrow(/review/i);
      expect(send).toHaveBeenCalledTimes(1);
    }
  });

  it('fails closed when the key is absent or preflight fails', async () => {
    const missing = fake([]);
    await expect(manageWebhook('activate', {}, missing)).rejects.toThrow(/SANITY_TOKEN/);
    expect(missing).not.toHaveBeenCalled();
    await expect(manageWebhook('activate', { SANITY_TOKEN: env.SANITY_TOKEN }, missing)).rejects.toThrow(/REVALIDATE_SECRET/);
    const send = fake([], new Response('must not be logged', { status: 401 }));
    await expect(manageWebhook('activate', env, send)).rejects.toThrow('Worker POST HTTP 401');
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('counts three unique private deliveries and cleans up on success and on a failed edit', async () => {
    for (const fail of [true, false]) {
      const mutations = [];
      let slug;
      const send = async (url, init) => {
        if (url.includes('/messages?')) {
          return Response.json([{ id: String(mutations.length), resultCode: 200,
            payload: JSON.stringify({ _type: 'portfolio', slug }) }]);
        }
        if (init.method === 'GET') return Response.json([record]);
        const [m] = JSON.parse(init.body).mutations;
        mutations.push(m);
        if (m.patch && fail) return new Response(null, { status: 403 });
        slug = (m.create || m.patch?.set)?.slug?.current ?? slug;
        return Response.json({});
      };
      const run = manageWebhook('probe', env, send);
      if (fail) await expect(run).rejects.toThrow('Sanity POST HTTP 403');
      else expect(await run).toMatchObject({ deliveries: 3 });
      const id = mutations[0].create._id;
      expect(id).toMatch(/^webhookcheck\.[a-f0-9-]+$/);
      expect(mutations[1].patch.id).toBe(id);
      expect(mutations.at(-1)).toEqual({ delete: { id } });
    }
  });
});
