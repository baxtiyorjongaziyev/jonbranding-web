// Only a plain document may use this cache. OpenNext still handles all router
// payloads, explicit reloads, preview sessions and language negotiation.
export function homeDocumentLocale(request: Request): string | undefined {
  const url = new URL(request.url);
  const h = request.headers;
  if (request.method !== 'GET' || url.origin !== 'https://jonbranding.uz' ||
      url.search || !/^\/(?:en|ru|zh)?$/.test(url.pathname)) return;
  if (['authorization', 'range', 'if-none-match', 'if-modified-since', 'x-isr',
    'x-prerender-revalidate', 'rsc', 'purpose', 'sec-purpose', 'pragma'].some(key => h.has(key)) ||
    Array.from(h.keys()).some(key => key.startsWith('next-')) ||
    /no-(?:store|cache)|max-age\s*=\s*0/i.test(h.get('cache-control') || '')) return;
  if (!/(?:^|,\s*)(?:text\/html|\*\/\*)(?:\s*[,;]|$)/i.test(h.get('accept') || '*/*')) return;
  const cookies = h.get('cookie');
  if (cookies && !cookies.split(';').every(part => /^__Host-jb-intake=/.test(part.trim()))) return;
  if (url.pathname !== '/') return url.pathname.slice(1);

  // A chosen locale is handled above via the cookie bypass. Match getLocale's
  // country precedence. Leave ambiguous language preferences to middleware.
  const country = h.get('x-vercel-ip-country') || h.get('x-country-code') ||
    h.get('cf-ipcountry') || h.get('x-appengine-country');
  const lang = h.get('accept-language')?.trim();
  if (country?.toUpperCase() === 'UZ' || !lang || lang === '*' ||
      /^uz(?:-[a-z0-9]+)*(?:,|$)/i.test(lang)) return 'uz';
}

function templateLifetime(response: Response): number {
  const h = response.headers;
  const control = h.get('cache-control') || '';
  const remaining = Number(/(?:^|,)\s*s-maxage=(\d+)\s*(?:,|$)/i.exec(control)?.[1]);
  const csp = h.get('content-security-policy') || '';
  if (response.status !== 200 || !h.get('content-type')?.startsWith('text/html') ||
    h.get('x-opennext-cache') !== 'HIT' || h.has('set-cookie') ||
    !csp.includes('script-src ') || csp.includes("'nonce-") ||
    /private|no-store|no-cache/i.test([control, h.get('cdn-cache-control'), h.get('cloudflare-cdn-cache-control')].join(',')) ||
    h.get('vary')?.includes('*') ||
    !(remaining > 1)) return 0;
  // Sanity tag updates must be picked up on the next OpenNext check. Hits
  // never renew this TTL and stale responses are never copied into the cache.
  return Math.min(30, remaining);
}

type TemplateContext = { waitUntil(task: Promise<unknown>): void };
type FetchPage = (request: Request) => Promise<Response>;

export async function fetchHomeDocument(
  request: Request,
  buildId: string,
  ctx: TemplateContext,
  load: FetchPage,
  started: number,
  styleLinks = '',
): Promise<Response> {
  if (!buildId || typeof caches === 'undefined') return load(request);
  const locale = homeDocumentLocale(request);
  if (!locale) return load(request);
  const key = new Request(`https://jonbranding.uz/.open-next/home/${buildId}/${locale}`);
  const guarded = Date.now();
  let cache: Cache;
  let response: Response | undefined;
  try {
    cache = await caches.open('jb-home-templates');
    response = await cache.match(key);
  } catch {
    return load(request);
  }

  const lookup = Date.now();
  const hit = !!response;
  if (!response) {
    // OpenNext uses the canonical Host for same-origin rewrites and ISR jobs.
    // No user-specific headers or cookies are sent to the template renderer.
    response = await load(new Request(request.url, {
      headers: { host: new URL(request.url).host, accept: 'text/html', 'accept-language': locale },
    }));
    const ttl = templateLifetime(response);
    if (ttl) {
      const headers = new Headers(response.headers);
      headers.set('cache-control', `public, max-age=${ttl}`);
      headers.delete('cdn-cache-control');
      const template = new Response(response.clone().body, { headers });
      ctx.waitUntil(cache.put(key, template).catch(() => undefined));
    }
  }

  // Intake and CSP are applied independently to every document by the outer
  // worker. Never propagate the template's caching directives to the browser.
  const headers = new Headers(response.headers);
  headers.delete('age');
  headers.delete('cf-cache-status');
  headers.delete('etag');
  headers.set('cache-control', 'private, no-store');
  headers.set('cdn-cache-control', 'no-store');
  if (styleLinks && response.status === 200 && headers.get('content-type')?.startsWith('text/html')) {
    headers.append('link', styleLinks);
  }
  headers.append('server-timing', [
    `guard;dur=${guarded - started}`,
    `template;dur=${lookup - guarded};desc="${hit ? 'HIT' : 'MISS'}"`,
    `app;dur=${Date.now() - lookup}`,
  ].join(', '));
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
