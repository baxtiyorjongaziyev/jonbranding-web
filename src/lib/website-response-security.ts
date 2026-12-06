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
 * Phase 1 of the nonce migration: stamp a fresh nonce on every script in an HTML response and
 * announce the strict policy as Report-Only. The enforced policy is untouched. Pages are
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
