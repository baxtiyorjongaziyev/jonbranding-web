// LinkedIn Community Management API (Posts API) — kompaniya sahifasiga matnli post.
// Ruxsat: w_organization_social; token egasi sahifada ADMINISTRATOR yoki CONTENT_ADMIN bo'lishi kerak.

export const DEFAULT_ORG_ID = '106096719';
const API_VERSION = process.env.LINKEDIN_API_VERSION?.trim() || '202511';

/** "little text" formatidagi maxsus belgilar escape qilinmasa LinkedIn matnni kesib tashlaydi. */
export function escapeLittleText(text: string): string {
  return text.replace(/[\\|{}@[\]()<>#*_~]/g, (ch) => `\\${ch}`);
}

/** LINKEDIN_ACCESS_TOKEN yoki refresh token orqali yangi access token. */
export async function getAccessToken(fetcher: typeof fetch = fetch): Promise<string> {
  const refresh = process.env.LINKEDIN_REFRESH_TOKEN?.trim();
  const clientId = process.env.LINKEDIN_CLIENT_ID?.trim();
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET?.trim();
  if (refresh && clientId && clientSecret) {
    const res = await fetcher('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh, client_id: clientId, client_secret: clientSecret }),
    });
    const data = (await res.json().catch(() => ({}))) as { access_token?: string; error_description?: string };
    if (!res.ok || !data.access_token) throw new Error(`LinkedIn token yangilanmadi: ${res.status} ${data.error_description ?? ''}`.trim());
    return data.access_token;
  }
  const token = process.env.LINKEDIN_ACCESS_TOKEN?.trim();
  if (!token) throw new Error('LINKEDIN_ACCESS_TOKEN (yoki LINKEDIN_REFRESH_TOKEN + CLIENT_ID/SECRET) sozlanmagan');
  return token;
}

/** Post e'lon qiladi, LinkedIn post URN'ini qaytaradi. */
export async function publishOrganizationPost(text: string, fetcher: typeof fetch = fetch): Promise<string> {
  const orgId = process.env.LINKEDIN_ORG_ID?.trim() || DEFAULT_ORG_ID;
  const token = await getAccessToken(fetcher);
  const res = await fetcher('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
      'LinkedIn-Version': API_VERSION,
      'X-Restli-Protocol-Version': '2.0.0',
    },
    body: JSON.stringify({
      author: `urn:li:organization:${orgId}`,
      commentary: escapeLittleText(text),
      visibility: 'PUBLIC',
      distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false,
    }),
  });
  if (res.status !== 201) {
    throw new Error(`LinkedIn post xatosi ${res.status}: ${(await res.text().catch(() => '')).slice(0, 300)}`);
  }
  return res.headers.get('x-restli-id') ?? res.headers.get('x-linkedin-id') ?? '';
}
