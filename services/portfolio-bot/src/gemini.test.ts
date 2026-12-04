import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import axios from 'axios';
import { callGemini, GEMINI_MODELS } from './gemini.js';

const realPost = axios.post;
let calls: string[] = [];
let waits: number[] = [];
let configs: Array<{ maxRedirects?: number }> = [];
const options = { timeout: 1000, wait: async (ms: number) => void waits.push(ms) };

/** Har chaqiruvga navbatdagi status; ro'yxat tugasa oxirgisi takrorlanadi. */
function stub(...statuses: number[]) {
  axios.post = (async (url: string, _body: unknown, config?: { maxRedirects?: number }) => {
    const status = statuses[Math.min(calls.length, statuses.length - 1)];
    calls.push(url.match(/models\/(.+):generateContent$/)?.[1] ?? url);
    configs.push(config ?? {});
    if (status !== 200) throw Object.assign(new Error(`HTTP ${status}`), { response: { status } });
    return { data: { candidates: [{ content: { parts: [{ text: 'ok' }] } }] } };
  }) as typeof axios.post;
}

beforeEach(() => {
  calls = [];
  waits = [];
  configs = [];
  delete process.env.GEMINI_MODEL;
});
afterEach(() => {
  axios.post = realPost;
  delete process.env.GEMINI_MODEL;
});

for (const status of [404, 429, 503]) {
  test(`${status}: keyingi modelga kutmasdan o'tadi`, async () => {
    stub(status, 200);
    assert.equal(await callGemini({}, options), 'ok');
    assert.deepEqual(calls, GEMINI_MODELS.slice(0, 2));
    assert.deepEqual(waits, []);
    assert.equal(configs[0]?.maxRedirects, 0);
  });
}

test('403: boshqa model sinalmaydi', async () => {
  stub(403);
  await assert.rejects(callGemini({}, options), /403/);
  assert.equal(calls.length, 1);
});

test('GEMINI_MODEL birinchi sinaladi', async () => {
  process.env.GEMINI_MODEL = 'maxsus-model';
  stub(404, 200);
  await callGemini({}, options);
  assert.deepEqual(calls, ['maxsus-model', GEMINI_MODELS[0]]);
});

test("hammasi 404: qayta aylanmaydi", async () => {
  stub(404);
  await assert.rejects(callGemini({}, options), /404/);
  assert.equal(calls.length, GEMINI_MODELS.length);
});

test('hammasi 429: kutib qayta urinadi, keyin xato', async () => {
  stub(429);
  await assert.rejects(callGemini({}, options), /429/);
  assert.equal(calls.length, GEMINI_MODELS.length * 3);
  assert.deepEqual(waits, [21_000, 21_000]);
});
