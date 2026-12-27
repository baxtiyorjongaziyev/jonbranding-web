import { createRequire } from 'node:module';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { expect, it } from 'vitest';

const { retainNextAssets } = createRequire(import.meta.url)('../../scripts/retain-next-assets.cjs');

it('retains missing hashed files only and snapshots the unmerged release', () => {
  const parent = resolve(tmpdir());
  const root = mkdtempSync(join(parent, 'jb-static-'));
  const output = join(root, '.open-next');
  const live = join(output, 'assets', '_next', 'static');
  const cache = join(output, 'public-static-snapshot');
  const old = ['css/e236d51628e916b5.css', 'chunks/app/[lang]/page-9a94ee83f9c0402f.js', 'media/313510e2713fb214-s.p.woff2'];
  const current = 'css/8e2e7ccca081d6ee.css';
  const excluded = ['chunks/unchanged.js', 'debug-1234567812345678.js.map', 'index.html', 'some/_buildManifest.js'];
  const write = (dir: string, name: string, data: string) => {
    const file = join(dir, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, data);
  };
  try {
    write(live, current, 'new');
    write(live, 'index.html', 'new page');
    expect(retainNextAssets(root)).toEqual({ current: 1, retained: 0 });
    expect(existsSync(join(cache, 'index.html'))).toBe(false);
    write(cache, current, 'stale');
    for (const name of [...old, ...excluded]) write(cache, name, 'previous');
    expect(retainNextAssets(root)).toEqual({ current: 1, retained: 3 });
    expect(readFileSync(join(live, current), 'utf8')).toBe('new');
    expect(readFileSync(join(cache, current), 'utf8')).toBe('new');
    for (const name of old) {
      expect(readFileSync(join(live, name), 'utf8')).toBe('previous');
      expect(existsSync(join(cache, name))).toBe(false);
    }
    expect(readFileSync(join(live, 'index.html'), 'utf8')).toBe('new page');
    for (const name of excluded.filter(n => n !== 'index.html')) expect(existsSync(join(live, name))).toBe(false);
  } finally {
    if (dirname(resolve(root)) === parent) rmSync(root, { recursive: true, force: true });
  }
});
