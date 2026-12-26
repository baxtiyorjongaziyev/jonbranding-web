type NonceRewriter = {
  on(selector: string, handlers: { element(element: { setAttribute(name: string, value: string): unknown }): void }): NonceRewriter;
  transform(response: Response): Response;
};

/**
 * Strict `script-src` derived from the enforced one: per-response nonce plus `'strict-dynamic'`,
 * without `'unsafe-inline'`. Host sources stay as a fallback for browsers without `'strict-dynamic'`.
 */
export function strictScriptSrc(csp: string, nonce: string): string | null {
  const directive = csp.split(';').map(value => value.trim()).find(value => /^script-src\s/i.test(value));
  if (!directive) return null;
  const sources = directive.split(/\s+/).slice(1).filter(source => !/^'(?:unsafe-inline|strict-dynamic|nonce-[^']*)'$/i.test(source));
  return ['script-src', `'nonce-${nonce}'`, "'strict-dynamic'", ...sources].join(' ');
}

/**
 * The gateway inserts inline GA config and a first-party script after the Worker
 * has returned HTML. Only allow inline scripts stamped by this Worker and the
 * site's actual local script paths. External vendors keep the original allowlist.
 * This prevents the gateway from starting analytics before the cookie choice.
 */
function restrictProductionScripts(request: Request, headers: Headers, nonce: string) {
  const { origin } = new URL(request.url);
  if (origin !== 'https://jonbranding.uz' && origin !== 'https://www.jonbranding.uz') return;
  const policy = headers.get('Content-Security-Policy');
  if (!policy) return;
  const directives = policy.split(';').map(part => part.trim());
  if (directives.some(part => /^script-src-elem\s/i.test(part))) return;
  const scripts = directives.find(part => /^script-src\s/i.test(part));
  if (!scripts) return;
  const sources = scripts.split(/\s+/).slice(1).flatMap(source => {
    if (source === "'self'") return [`${origin}/_next/`, `${origin}/cdn-cgi/`, `${origin}/sw.js`];
    if (source === "'unsafe-inline'") return [`'nonce-${nonce}'`];
    return [source];
  });
  headers.set('Content-Security-Policy', `${policy}; script-src-elem ${sources.join(' ')}`);
}

/**
 * Stamp a fresh nonce on every script and keep strict-dynamic in Report-Only. Pages are
 * static/ISR, so the nonce is added here at the edge, after the cache, never at render time.
 * A 304 carries no new nonce: the browser keeps the headers stored with the cached body.
 * Without HTMLRewriter (Node, Vitest, Vercel) the response passes through unchanged.
 */
function withScriptNonce(request: Request, response: Response, headers: Headers, csp: string): Response | null {
  const Rewriter = (globalThis as { HTMLRewriter?: new () => NonceRewriter }).HTMLRewriter;
  if (!Rewriter || request.method !== 'GET' || !response.body || response.status === 304) return null;
  if (!/^text\/html\b/i.test(headers.get('content-type') || '')) return null;
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
  const scriptSrc = strictScriptSrc(csp, nonce);
  if (!scriptSrc) return null;
  restrictProductionScripts(request, headers, nonce);
  headers.set('Content-Security-Policy-Report-Only', scriptSrc);
  headers.delete('content-length');
  const stamp = { element(element: { setAttribute(name: string, value: string): unknown }) { element.setAttribute('nonce', nonce); } };
  return new Rewriter()
    .on('script', stamp)
    .on('link[rel="preload"][as="script"]', stamp)
    .on('link[rel="modulepreload"]', stamp)
    .transform(new Response(response.body, { status: response.status, statusText: response.statusText, headers }));
}

/** Apply at the outer boundary, including early rejections and cached/static responses. */
export function secureWebsiteResponse(request: Request, response: Response): Response {
  const url = new URL(request.url);
  const headers = new Headers(response.headers);
  for (const name of Array.from(headers.keys())) {
    if (name.startsWith('x-middleware-') || name.startsWith('x-nextjs-') || name === 'x-powered-by') headers.delete(name);
  }
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), browsing-topics=()');
  headers.set('X-XSS-Protection', '0');
  if (url.protocol === 'https:') headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  const csp = headers.get('content-security-policy');
  if (csp) {
    // Keep required Next bootstrap/analytics scripts; prohibit inline event handlers and base-tag hijacking.
    const directives = csp.split(';').map(value => value.trim()).filter(value => value && !/^(?:script-src-attr|base-uri)\s/i.test(value));
    headers.set('Content-Security-Policy', [...directives, "script-src-attr 'none'", "base-uri 'none'"].join('; '));
  } else if (url.pathname.startsWith('/api/') || response.status >= 400) {
    headers.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  }
  if (url.pathname.startsWith('/api/') || response.status >= 400) {
    headers.set('Cache-Control', 'private, no-store');
    headers.set('CDN-Cache-Control', 'no-store');
  }
  if (response.status === 429 && !headers.has('retry-after')) headers.set('Retry-After', '60');
  const nonced = csp ? withScriptNonce(request, response, headers, csp) : null;
  if (nonced) return nonced;
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
