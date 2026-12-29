const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const bindings = [
  { name: 'OISHA_CHAT_BURST', type: 'ratelimit', namespace_id: '2026111401', simple: { limit: 5, period: 10 } },
  { name: 'OISHA_CHAT_MINUTE', type: 'ratelimit', namespace_id: '2026111402', simple: { limit: 30, period: 60 } },
  { name: 'JB_API_LIMIT', type: 'ratelimit', namespace_id: '2026111403', simple: { limit: 120, period: 60 } },
  { name: 'JB_FORM_LIMIT', type: 'ratelimit', namespace_id: '2026111404', simple: { limit: 5, period: 60 } },
  { name: 'JB_CONTACT_LIMIT', type: 'ratelimit', namespace_id: '2026111405', simple: { limit: 2, period: 60 } },
  { name: 'JB_LOGIN_LIMIT', type: 'ratelimit', namespace_id: '2026111406', simple: { limit: 5, period: 60 } },
  { name: 'JB_PAGE_LIMIT', type: 'ratelimit', namespace_id: '2026111407', simple: { limit: 120, period: 60 } },
  { name: 'JB_CHALLENGE_LIMIT', type: 'ratelimit', namespace_id: '2026111408', simple: { limit: 10, period: 60 } },
];

function readPreviewModeId() {
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '../.next/prerender-manifest.json'), 'utf8'));
    return typeof manifest?.preview?.previewModeId === 'string' ? manifest.preview.previewModeId : '';
  } catch {
    return '';
  }
}

// Wrangler serves /llms.txt directly from ASSETS. Next creates a static
// route body with the published rates, outside the public/ directory.
function publishLlmsAsset(root) {
  const text = fs.readFileSync(path.join(root, '.next/server/app/llms.txt.body'), 'utf8');
  if (!text.startsWith('# Jon.Branding') || /\{(?:rate|contact):/.test(text)) {
    throw new Error('Missing or incomplete llms.txt in the Next build');
  }
  const dir = path.join(root, '.open-next/assets');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'llms.txt'), text);
}

function copyBuildCacheToAssets() {
  const sourceDir = path.join(__dirname, '../.open-next/cache');
  const destDir = path.join(__dirname, '../.open-next/assets/cdn-cgi/_next_cache');
  if (!fs.existsSync(sourceDir)) return false;
  fs.mkdirSync(path.dirname(destDir), { recursive: true });
  fs.cpSync(sourceDir, destDir, { recursive: true, force: true });
  return true;
}

function runtimeSource() {
  const modules = ['logger', 'ops-chat', 'telegram-html', 'website-crm', 'oisha-input', 'intake-validation', 'intake-session', 'pdf-access', 'human-verification', 'website-admin-session', 'website-response-security', 'website-edge-guard', 'oisha-edge-guard'];
  modules.push('home-document-cache', 'media-range');
  const code = modules.map(name => ts.transpileModule(fs.readFileSync(path.join(__dirname, `../src/lib/${name}.ts`), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
  }).outputText.replace(/^import .*;\r?\n/gm, '').replace(/^export /gm, '')).join('\n');
  const previewModeId = JSON.stringify(readPreviewModeId());
  return `(() => {\nconst JB_PRERENDER_REVALIDATE_ID = ${previewModeId};\n${code}\nreturn {handleWebsiteQueue, guardWebsiteRequest, guardOishaRequest, fetchHomeDocument, attachIntakeSession, secureWebsiteResponse, serveMediaRange};\n})()`;
}

// Only advertise hashed, same-origin styles present in every homepage.
// A changed Next output format should simply fall back to normal HTML discovery.
function homeStyleLinks(documents) {
  if (!documents.length) return '';
  const styles = documents.map(html => new Set(
    Array.from(html.matchAll(/<link rel="stylesheet" href="(\/_next\/static\/css\/[a-f0-9]+\.css)"[^>]*>/g), m => m[1])
  ));
  return [...styles[0]].filter(href => styles.every(set => set.has(href)))
    .map(href => `<${href}>; rel=preload; as=style`).join(', ');
}

function wrapperSource(originalName, legacyOrigin = '', buildId = '', styleLinks = '') {
  return `
const __jbRuntime = ${runtimeSource()};
${originalName}.queue = __jbRuntime.handleWebsiteQueue;
const __jbOriginalFetch = ${originalName}.fetch;
// This flag distinguishes the first fetch in an isolate, not the first
// visitor or TCP connection. Never retain any request data here.
let __jbFirstFetch = true;
${originalName}.fetch = async function(request, env, ctx) {
  const firstFetch = __jbFirstFetch;
  __jbFirstFetch = false;
  const started = Date.now();
  const checked = await __jbRuntime.guardWebsiteRequest(request, env);
  if (checked instanceof Response) return __jbRuntime.secureWebsiteResponse(request, checked);
  const chat = await __jbRuntime.guardOishaRequest(checked, env);
  if (chat instanceof Response) return __jbRuntime.secureWebsiteResponse(request, chat);
  request = chat;
  const assetPath = new URL(request.url).pathname;
  ${!legacyOrigin ? `
  if (['GET','HEAD'].includes(request.method) && (assetPath === '/jamoa' || /\\.(?:html|ico|svg|png|jpe?g|webp|avif|woff2?|css|js|mp4|ogg|m4a|mp3|pdf|txt|xml)$/.test(assetPath) || assetPath.startsWith('/_next/static/'))) {
    const assetRequest = assetPath === '/jamoa' ? new Request(new URL('/jamoa.html', request.url), request) : request;
    const asset = await env.ASSETS.fetch(assetRequest);
    if (asset.status !== 404) {
      const media = await __jbRuntime.serveMediaRange(request, asset);
      return __jbRuntime.secureWebsiteResponse(request, await __jbRuntime.attachIntakeSession(request, media, env));
    }
  }
  ` : ''}
  ${legacyOrigin ? `
  const legacyAsset = async input => {
    const original = new Request(input);
    const target = new URL(original.url); target.host = ${JSON.stringify(new URL(legacyOrigin).host)}; target.protocol = 'https:';
    return fetch(target, {method: original.method === 'HEAD' ? 'HEAD' : 'GET', headers: {Accept: original.headers.get('accept') || '*/*'}, redirect: 'follow'});
  };
  if (new URL(request.url).pathname.startsWith('/_next/static/')) return __jbRuntime.secureWebsiteResponse(request, await legacyAsset(request));
  const assets = env.ASSETS;
  env = {...env, ASSETS: {async fetch(input, init) {const response = await assets.fetch(input, init); return response.status === 404 ? legacyAsset(new Request(input, init)) : response;}}};
  ` : ''}
  const __isInternalRevalidate = checked.headers.get('x-isr') === '1' && checked.headers.has('x-prerender-revalidate');
  const render = input => __jbOriginalFetch(input, env, ctx);
  const isHome = ['/', '/en', '/ru', '/zh'].includes(assetPath);
  let response = isHome
    ? await __jbRuntime.fetchHomeDocument(request, ${JSON.stringify(buildId)}, ctx, render, started, ${JSON.stringify(styleLinks)})
    : await render(request);
  const rendered = isHome ? Date.now() : 0;
  const __revalidated = __isInternalRevalidate ? response.headers.get('x-nextjs-cache') : null;
  response = await __jbRuntime.attachIntakeSession(request, response, env);
  if (new URL(request.url).pathname.startsWith('/api/')) {
    const headers = new Headers(response.headers); headers.set('Cache-Control', 'private, no-store'); headers.set('X-Content-Type-Options', 'nosniff');
    response = new Response(response.body, {status: response.status, statusText: response.statusText, headers});
  }
  let secured = __jbRuntime.secureWebsiteResponse(request, response);
  if (isHome && request.method === 'GET' && !__isInternalRevalidate &&
      (secured.headers.get('content-type')?.startsWith('text/html') || secured.status === 307)) {
    const headers = new Headers(secured.headers);
    if (!headers.get('server-timing')?.includes('template;dur=')) {
      headers.append('server-timing', 'render;dur=' + (rendered - started));
    }
    headers.append('server-timing', 'finalize;dur=' + (Date.now() - rendered));
    headers.append('server-timing', 'isolate;desc="' + (firstFetch ? 'first' : 'reused') + '"');
    secured = new Response(secured.body, { status: secured.status, statusText: secured.statusText, headers });
  }
  if (__revalidated) {
    const headers = new Headers(secured.headers);
    headers.set('x-nextjs-cache', __revalidated);
    secured = new Response(secured.body, {status: secured.status, statusText: secured.statusText, headers});
  }
  return secured;
};
// Cloudflare cron (wrangler triggers.crons) — blog va LinkedIn avtomatlarini o'z worker'i orqali chaqiradi.
${originalName}.scheduled = async function(controller, env, ctx) {
  if (!env.CRON_SECRET) return;
  const jobs = [['blog-agent', env.BLOG_AUTOPILOT], ['linkedin-agent', env.LINKEDIN_AUTOPILOT]];
  for (const [job, flag] of jobs) {
    if (String(flag || '').toLowerCase() === 'off') continue;
    const request = new Request('https://www.jonbranding.uz/api/' + job, {headers: {authorization: 'Bearer ' + env.CRON_SECRET, 'cf-connecting-ip': '127.0.0.1'}});
    ctx.waitUntil(${originalName}.fetch(request, env, ctx).then(async response => {
      console.log('[cron] ' + job, response.status, (await response.text()).slice(0, 500));
    }).catch(error => console.error('[cron] ' + job + ' failed', String(error))));
  }
};`;
}

function patchSnapshot(source, legacyOrigin) {
  if (!source.includes('var worker_default = {') || source.includes('const __jbRuntime =')) throw new Error('Unrecognized or already protected snapshot');
  return source + wrapperSource('worker_default', legacyOrigin);
}

module.exports = { bindings, runtimeSource, wrapperSource, patchSnapshot, homeStyleLinks, publishLlmsAsset };
if (require.main === module) {
  publishLlmsAsset(path.join(__dirname, '..'));
  const copiedCache = copyBuildCacheToAssets();
  const { bundleWorkerEntry } = require('./bundle-worker-entry.cjs');
  const entry = bundleWorkerEntry(path.join(__dirname, '..'));
  const target = path.join(entry, 'security-worker.mjs');
  const buildId = fs.readFileSync(path.join(__dirname, '../.next/BUILD_ID'), 'utf8').trim();
  const styleLinks = homeStyleLinks(['uz', 'ru', 'en', 'zh'].map(locale => {
    const file = path.join(__dirname, '../.next/server/app', locale + '.html');
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  }));
  fs.writeFileSync(target, `import original from './worker.js';\nexport * from './worker.js';\n${wrapperSource('original', '', buildId, styleLinks)}\nexport default original;\n`);
  console.log(`Built security-worker.mjs from tested source guards${copiedCache ? ' and synced build cache into assets' : ''}`);
}
