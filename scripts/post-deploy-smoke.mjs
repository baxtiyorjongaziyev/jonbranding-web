import fs from 'node:fs';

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

export async function runSmoke(checks = SMOKE_CHECKS, fetchImpl = fetch) {
  const results = [];
  let failed = 0;

  for (const check of checks) {
    try {
      const res = await fetchWithFallback(check.path, fetchImpl);
      const okStatus = res.status >= 200 && res.status < 300;
      const okBody = !check.mustInclude || res.text.toLowerCase().includes(check.mustInclude.toLowerCase());
      const ok = okStatus && okBody;
      if (!ok) failed += 1;
      results.push({
        path: check.path,
        status: res.status,
        usedFallback: Boolean(res.usedFallback),
        ok,
        reason: !okStatus ? `HTTP ${res.status}` : !okBody ? `missing "${check.mustInclude}"` : 'ok',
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
  const { results, failed } = await runSmoke();
  const lines = [
    '## Post-Deploy Production Smoke',
    '',
    '| Endpoint | Status | Target | Result |',
    '|---|---:|---|---|',
    ...results.map(
      (r) =>
        `| \`${r.path}\` | ${r.status || 'ERR'} | ${r.usedFallback ? 'workers.dev' : 'primary'} | ${r.ok ? 'PASS' : `FAIL (${r.reason})`} |`,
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
