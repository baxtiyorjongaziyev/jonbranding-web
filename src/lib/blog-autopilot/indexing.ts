// Yangi URL e'lon qilingach qidiruv tizimlariga xabar berish.
// - IndexNow: Bing va Yandex (kalit INDEXNOW_KEY secret'da, /indexnow-key.txt orqali tasdiqlanadi).
// - Google: sitemap ping 2023-yildan o'chirilgan, Indexing API faqat JobPosting uchun.
//   Yagona rasmiy yo'l — Search Console API orqali sitemap'ni qayta yuborish
//   (GSC_SERVICE_ACCOUNT_JSON secret bo'lsa). Batafsil: docs/BLOG-AVTOMAT.md.
import { logger } from '@/lib/logger';

export const INDEXNOW_ENDPOINTS = ['https://api.indexnow.org/indexnow', 'https://yandex.com/indexnow'];

export type PingResult = { target: string; ok: boolean; status?: number; error?: string };

export async function pingIndexNow(urls: string[], siteUrl: string, key = process.env.INDEXNOW_KEY?.trim()): Promise<PingResult[]> {
  if (!key) return [{ target: 'indexnow', ok: false, error: 'INDEXNOW_KEY sozlanmagan' }];
  const host = new URL(siteUrl).host;
  const body = JSON.stringify({ host, key, keyLocation: `${siteUrl}/indexnow-key.txt`, urlList: urls });
  return Promise.all(
    INDEXNOW_ENDPOINTS.map(async (endpoint) => {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body,
          signal: AbortSignal.timeout(10_000),
        });
        // 200 va 202 — qabul qilindi.
        return { target: endpoint, ok: response.status === 200 || response.status === 202, status: response.status };
      } catch (error) {
        return { target: endpoint, ok: false, error: error instanceof Error ? error.message : String(error) };
      }
    }),
  );
}

type ServiceAccount = { client_email: string; private_key: string };

function base64Url(input: ArrayBuffer | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/={1,2}$/, '');
}

export async function googleAccessToken(
  account: ServiceAccount,
  scope = 'https://www.googleapis.com/auth/webmasters',
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = base64Url(
    JSON.stringify({
      iss: account.client_email,
      scope,
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  );
  const pem = account.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const cryptoKey = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', cryptoKey, new TextEncoder().encode(`${header}.${claims}`));
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claims}.${base64Url(signature)}`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const data = (await response.json().catch(() => ({}))) as { access_token?: string; error?: string };
  if (!data.access_token) throw new Error(`Google OAuth: ${data.error || response.status}`);
  return data.access_token;
}

/** Search Console'ga sitemap'ni qayta yuboradi — Google yangi URL'ni tezroq ko'radi. */
export async function resubmitGoogleSitemap(siteUrl: string, raw = process.env.GSC_SERVICE_ACCOUNT_JSON): Promise<PingResult> {
  if (!raw?.trim()) return { target: 'google-search-console', ok: false, error: 'GSC_SERVICE_ACCOUNT_JSON sozlanmagan' };
  try {
    const account = JSON.parse(raw) as ServiceAccount;
    const token = await googleAccessToken(account);
    const property = process.env.GSC_SITE_URL?.trim() || `${siteUrl}/`;
    const sitemap = `${siteUrl}/sitemap.xml`;
    const response = await fetch(
      `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/sitemaps/${encodeURIComponent(sitemap)}`,
      { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10_000) },
    );
    return { target: 'google-search-console', ok: response.ok, status: response.status };
  } catch (error) {
    logger.warn('[blog-autopilot] Google sitemap resubmit failed', { error: String(error) });
    return { target: 'google-search-console', ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
