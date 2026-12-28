import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import ts from 'typescript';

const { workerEntry } = createRequire(import.meta.url)('../../scripts/bundle-worker-entry.cjs');
const { homeStyleLinks } = createRequire(import.meta.url)('../../scripts/website-security-runtime.cjs');

it('preloads only shared same-origin hashed styles and tolerates missing output', () => {
  const css = (url: string) => `<link rel="stylesheet" href="${url}" data-precedence="next"/>`;
  const common = css('/_next/static/css/12ab.css') + css('https://example.org/theme.css') + css('/app.css');
  expect(homeStyleLinks([common + common, common + css('/_next/static/css/cdef.css')]))
    .toBe('</_next/static/css/12ab.css>; rel=preload; as=style');
  expect(homeStyleLinks([common, ''])).toBe('');
  expect(homeStyleLinks([])).toBe('');
});

const original = [
  'import { handler as middlewareHandler } from "./middleware/handler.mjs";',
  "export { DOQueueHandler } from './.build/durable-objects/queue.js';",
  'export default { async fetch(request, env, ctx) {',
  'const result = await middlewareHandler(request, env, ctx);',
  'if (result instanceof Response) return result;',
  'const { handler } = await import("./server-functions/default/handler.mjs");',
  'return handler(result, env, ctx, request.signal);',
  '} };',
].join('\n');

it('defers middleware until OpenNext is needed, keeping Durable Objects and fallback ordering', () => {
  const entry = workerEntry(original);
  expect(entry).not.toContain('middleware/handler.mjs');
  expect(entry).toContain("from '../.build/durable-objects/queue.js'");
  const middleware = 'const { handler: middlewareHandler } = await import("./middleware-lazy.js")';
  expect(entry).toContain(middleware);
  expect(entry.indexOf('async fetch(')).toBeLessThan(entry.indexOf(middleware));
  expect(entry.indexOf(middleware)).toBeLessThan(entry.indexOf('await middlewareHandler('));
  expect(entry).toContain('const { handler } = await import("./fallback.js")');
  expect(entry.indexOf('return result;')).toBeLessThan(entry.indexOf('await import("./fallback.js")'));
  expect(entry).not.toContain('server-functions/default');

  const { config } = ts.parseConfigFileTextToJson('wrangler.jsonc', readFileSync('wrangler.jsonc', 'utf8'));
  expect(config.main).toBe('.open-next/entry/security-worker.mjs');
  expect(config.find_additional_modules).toBe(true);
  expect(config.rules).toContainEqual(expect.objectContaining({
    type: 'ESModule', globs: expect.arrayContaining(['./fallback.js', 'fallback.js', './middleware-lazy.js', 'middleware-lazy.js']),
  }));
});

it('rejects a changed adapter entry instead of publishing a broken server import', () => {
  const load = 'await import("./server-functions/default/handler.mjs");';
  expect(() => workerEntry('export default {};')).toThrow(/OpenNext/);
  expect(() => workerEntry(original + load)).toThrow(/OpenNext/);
  expect(() => workerEntry(original.replace('middleware/handler', 'middleware/new'))).toThrow(/OpenNext/);
  expect(() => workerEntry(original.replace('async fetch(', 'async renamed('))).toThrow(/OpenNext/);
});
