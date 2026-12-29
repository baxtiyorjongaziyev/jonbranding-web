import fs from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';

const PRIMARY_ORIGIN = process.env.SMOKE_PRIMARY_ORIGIN || 'https://www.jonbranding.uz';
const FALLBACK_ORIGIN = process.env.SMOKE_FALLBACK_ORIGIN || 'https://jonbranding-web.baxtiyorjongaziyev.workers.dev';
const TIMEOUT_MS = Number(process.env.SMOKE_TIMEOUT_MS || 15_000);

export const SMOKE_CHECKS = [
  { path: '/uz', mustInclude: '<html' },
  { path: '/uz/narxlar', mustInclude: '<html' },
  { path: '/uz/xizmatlar/car-wrap-design', mustInclude: 'application/ld+json' },
  { path: '/uz/xizmatlar/posm-materiallar', mustInclude: 'application/ld+json' },
  { path: '/uz/xizmatlar/targeting', mustInclude: 'application/ld+json' },
  { path: '/robots.txt', mustInclude: 'GPTBot' },
  { path: '/sitemap.xml', mustInclude: '<urlset' },
  { path: '/llms.txt', mustInclude: 'jonbranding' },
];

export async function fetchWithFallback(path, fetchImpl = fetch) {
  const tryUrl = async (origin) => {
    const res = await fetchImpl(`${origin}${path}`, {
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'user-agent': 'jonbranding-post-deploy-smoke/1.0' },
    });
    const text = await res.text();
    return { origin, status: res.status, text };
  };

  let result = await tryUrl(PRIMARY_ORIGIN);
  if (result.status === 403 && FALLBACK_ORIGIN && FALLBACK_ORIGIN !== PRIMARY_ORIGIN) {
    result = await tryUrl(FALLBACK_ORIGIN);
    result.usedFallback = true;
  }
  return result;
}

// The previous asset can still be served for a few seconds after Wrangler exits.
// Only retry the known static-file transition. A stale 200 is also a failure.
async function fetchRelease(check, fetchImpl, options) {
  let attempts = 1;
  let response = await fetchWithFallback(check.path, fetchImpl);
  const expected = check.path === '/llms.txt' ? options.releaseText : undefined;
  if (expected !== undefined) {
    for (const ms of options.delays ?? [3000, 6000, 12000]) {
      const stale = response.status === 200 && response.text !== expected;
      if (!stale && response.status !== 404) break;
      await delay(ms);
      attempts++;
      response = await fetchWithFallback(check.path, fetchImpl);
    }
  }
  return { ...response, attempts, expected };
}

function failureReason(check, response) {
  if (response.status < 200 || response.status >= 300) return `HTTP ${response.status}`;
  if (response.expected !== undefined && response.text !== response.expected) return 'stale release text';
  if (check.mustInclude && !response.text.toLowerCase().includes(check.mustInclude.toLowerCase())) {
    return `missing "${check.mustInclude}"`;
  }
}

/** @param {{releaseText?: string, delays?: number[]}} [options] */
export async function runSmoke(checks = SMOKE_CHECKS, fetchImpl = fetch, options = {}) {
  const results = [];
  let failed = 0;

  for (const check of checks) {
    try {
      const res = await fetchRelease(check, fetchImpl, options);
      const reason = failureReason(check, res);
      if (reason) failed += 1;
      results.push({
        path: check.path,
        status: res.status,
        attempts: res.attempts,
        usedFallback: Boolean(res.usedFallback),
        ok: !reason,
        reason: reason ?? 'ok',
      });
    } catch (err) {
      failed += 1;
      results.push({
        path: check.path,
        status: 0,
        usedFallback: false,
        ok: false,
        reason: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return { results, failed };
}

const isMain = process.argv[1] && import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`;
if (isMain || process.argv[1]?.endsWith('post-deploy-smoke.mjs')) {
  const assetPath = '.open-next/assets/llms.txt';
  const releaseText = process.env.GITHUB_ACTIONS || fs.existsSync(assetPath)
    ? fs.readFileSync(assetPath, 'utf8') : undefined;
  const { results, failed } = await runSmoke(SMOKE_CHECKS, fetch, { releaseText });
  const lines = [
    '## Post-Deploy Production Smoke',
    '',
    '| Endpoint | Status | Target | Attempts | Result |',
    '|---|---:|---|---:|---|',
    ...results.map(
      (r) =>
        `| \`${r.path}\` | ${r.status || 'ERR'} | ${r.usedFallback ? 'workers.dev' : 'primary'} | ${r.attempts ?? 1} | ${r.ok ? 'PASS' : `FAIL (${r.reason})`} |`,
    ),
    '',
  ];
  const output = lines.join('\n');
  console.log(output);
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, output);
  }
  if (failed > 0) {
    process.exit(1);
  }
}
