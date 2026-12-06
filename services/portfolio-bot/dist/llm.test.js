import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { claudeEnv, llmProvider, toClaudePrompt } from './llm.js';
test('Claude token Gemini kalitidan ustun', () => {
    const saved = { ...process.env };
    delete process.env.LLM_PROVIDER;
    process.env.GEMINI_API_KEY = 'g';
    process.env.CLAUDE_CODE_OAUTH_TOKEN = 'c';
    assert.equal(llmProvider(), 'claude');
    delete process.env.CLAUDE_CODE_OAUTH_TOKEN;
    delete process.env.ANTHROPIC_API_KEY;
    assert.equal(llmProvider(), 'gemini');
    delete process.env.GEMINI_API_KEY;
    assert.equal(llmProvider(), null);
    process.env = saved;
});
test('Gemini body Claude prompti va rasm fayllariga aylanadi, tartib saqlanadi', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'llmt-'));
    const png = Buffer.from('abc').toString('base64');
    const { prompt, images } = toClaudePrompt({ contents: [{ parts: [{ text: 'Salom' }, { inlineData: { mimeType: 'image/jpeg', data: png } }, { inlineData: { mimeType: 'image/png', data: png } }] }] }, dir);
    assert.equal(images.length, 2);
    assert.ok(images[0].endsWith('image_0.jpg') && images[1].endsWith('image_1.png'));
    assert.equal(fs.readFileSync(images[0], 'utf8'), 'abc');
    assert.ok(prompt.startsWith('Salom'));
    assert.ok(prompt.includes('0: ./image_0.jpg') && prompt.includes('1: ./image_1.png'));
});
test("xavfli MIME fayl yo'liga tushmaydi", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'llmt-'));
    const { images } = toClaudePrompt({ contents: [{ parts: [{ inlineData: { mimeType: 'image/../../evil', data: 'YQ==' } }] }] }, dir);
    assert.equal(path.dirname(images[0]), dir);
    assert.ok(images[0].endsWith('image_0.jpg'));
});
test("Claude CLI'ga sirlar uzatilmaydi", () => {
    const env = claudeEnv({ PATH: '/bin', CLAUDE_CODE_OAUTH_TOKEN: 't', SANITY_TOKEN: 's', TG_SESSION: 'x', GEMINI_API_KEY: 'g' });
    assert.deepEqual(env, { PATH: '/bin', CLAUDE_CODE_OAUTH_TOKEN: 't' });
});
