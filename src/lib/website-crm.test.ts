import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FAILED_ORDERS_QUEUE, handleWebsiteQueue } from './website-crm';

const env = {
  OISHA_WEBSITE_LEAD_SECRET: 'fixture',
  TELEGRAM_BOT_TOKEN: 'bot-token',
  TELEGRAM_CHAT_ID: '-100sales',
  TELEGRAM_ERROR_CHAT_ID: '-100ops',
};

function message(name = 'TEST <Ali>') {
  return {
    body: { name, phone: '+12025550186', note: 'Manba: magnet_patent_check\nSahifa: /xizmatlar/neyming' },
    ack: vi.fn(),
    retry: vi.fn(),
  };
}

function stubFetch(response: Response) {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function telegramPayload(fetchMock: ReturnType<typeof stubFetch>) {
  return JSON.parse(String(fetchMock.mock.calls[0][1].body)) as Record<string, string>;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('orders the CRM never accepted', () => {
  it('asks the team to enter the order by hand', async () => {
    const fetchMock = stubFetch(Response.json({ ok: true }));
    const order = message();

    await handleWebsiteQueue({ queue: FAILED_ORDERS_QUEUE, messages: [order] }, env);

    expect(String(fetchMock.mock.calls[0][0])).toBe('https://api.telegram.org/botbot-token/sendMessage');
    const { text, parse_mode } = telegramPayload(fetchMock);
    expect(parse_mode).toBe('HTML');
    expect(text).toContain("CRM'ga tushmadi");
    expect(text).toContain("qo'lda kiriting");
    expect(text).toContain('TEST &lt;Ali&gt;');
    expect(text).toContain('+12025550186');
    expect(text).toContain('Manba: magnet_patent_check');
    expect(order.ack).toHaveBeenCalledOnce();
    expect(order.retry).not.toHaveBeenCalled();
  });

  it('goes to the ops chat, never to the sales chat', async () => {
    const configured = stubFetch(Response.json({ ok: true }));
    await handleWebsiteQueue({ queue: FAILED_ORDERS_QUEUE, messages: [message()] }, env);
    expect(telegramPayload(configured).chat_id).toBe('-100ops');

    const misconfigured = stubFetch(Response.json({ ok: true }));
    await handleWebsiteQueue(
      { queue: FAILED_ORDERS_QUEUE, messages: [message()] },
      { ...env, TELEGRAM_ERROR_CHAT_ID: env.TELEGRAM_CHAT_ID },
    );
    expect(telegramPayload(misconfigured).chat_id).toBe('-1003792973489');
  });

  it('keeps the order for another try when Telegram refuses the message', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    stubFetch(Response.json({ ok: false, description: 'chat not found' }, { status: 400 }));
    const order = message();

    await handleWebsiteQueue({ queue: FAILED_ORDERS_QUEUE, messages: [order] }, env);

    expect(order.retry).toHaveBeenCalledOnce();
    expect(order.ack).not.toHaveBeenCalled();
  });

  it('never logs customer details when the alert fails', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    stubFetch(Response.json({ ok: false, description: 'chat not found' }, { status: 400 }));

    await handleWebsiteQueue({ queue: FAILED_ORDERS_QUEUE, messages: [message()] }, env);

    const logged = JSON.stringify(log.mock.calls);
    expect(logged).toContain('chat not found');
    expect(logged).not.toMatch(/12025550186|TEST|bot-token/);
  });

  it('fits a very long note into one Telegram message', async () => {
    const fetchMock = stubFetch(Response.json({ ok: true }));
    const order = message();
    order.body.note = 'x'.repeat(9000);

    await handleWebsiteQueue({ queue: FAILED_ORDERS_QUEUE, messages: [order] }, env);

    expect(telegramPayload(fetchMock).text.length).toBeLessThanOrEqual(4096);
  });
});

it('still delivers the main queue to the CRM without alerting anyone', async () => {
  const fetchMock = stubFetch(Response.json({ status: 'success', lead_id: 42 }));
  const order = message();

  await handleWebsiteQueue({ queue: 'jb-website-crm', messages: [order] }, env);

  expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual(['https://oisha.jonbranding.uz/api/leads']);
  expect(order.ack).toHaveBeenCalledOnce();
});

it('is wired into the deployed worker and its queue settings', async () => {
  const { wrapperSource } = createRequire(import.meta.url)('../../scripts/website-security-runtime.cjs');
  const worker: { fetch: () => void; queue?: typeof handleWebsiteQueue } = { fetch: () => undefined };
  new Function('o', wrapperSource('o'))(worker);
  const fetchMock = stubFetch(Response.json({ ok: true }));
  const order = message();

  await worker.queue!({ queue: FAILED_ORDERS_QUEUE, messages: [order] }, env);

  expect(telegramPayload(fetchMock).chat_id).toBe('-100ops');
  expect(order.ack).toHaveBeenCalledOnce();

  const config = readFileSync('wrangler.jsonc', 'utf8');
  expect(config).toContain(`"dead_letter_queue": "${FAILED_ORDERS_QUEUE}"`);
  expect(config).toMatch(new RegExp(`"queue": "${FAILED_ORDERS_QUEUE}"`));
});
