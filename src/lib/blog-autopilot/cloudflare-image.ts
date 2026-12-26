import { decodeBase64 } from './cover';

// Cloudflare Workers AI bilan muqova chizish: kuniga 10 000 neyron bepul, kompyuter va brauzer kerak emas.
// Bitta 1344x768 rasm: 9B — 1 363.64 neyron, 4B — 104.20 (2026-12-23 narx sahifasi, 1 MP minimum).
export const CLOUDFLARE_COVER_MODELS = {
  '9b': '@cf/black-forest-labs/flux-2-klein-9b',
  '4b': '@cf/black-forest-labs/flux-2-klein-4b',
} as const;
export const PRIMARY_COVER_MODEL = CLOUDFLARE_COVER_MODELS['4b'];

export interface CloudflareCredentials {
  accountId: string;
  token: string;
}

/**
 * Faqat Workers Free: 10 000 neyron tugasa Cloudflare so'rovni rad etadi.
 * Paid hisobda sarfni kechikuvchi analytics bilan cheklash kafolat bermaydi, shuning uchun
 * pullik/noma'lum obuna yoki Billing Read ruxsati bo'lmasa generatsiya umuman boshlanmaydi.
 * GET faqat o'qiydi; obuna yaratish, tarif almashtirish yoki AI Gateway krediti ishlatilmaydi.
 */
export async function requireCloudflareFreePlan({ accountId, token }: CloudflareCredentials): Promise<void> {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/subscriptions`, {
    headers: { Authorization: `Bearer ${token}` },
    redirect: 'manual',
    signal: AbortSignal.timeout(20_000),
  });
  const data = await response.json().catch(() => null) as {
    success?: boolean;
    result?: Array<{ rate_plan?: { id?: string } }>;
    result_info?: { total_count?: number };
  } | null;
  if (!response.ok || data?.success !== true || !Array.isArray(data.result)) {
    throw new Error(`Bepul tarif tasdiqlanmadi (${response.status}); Billing Read ruxsati kerak. Rasm chizilmadi.`);
  }
  // Boshqa sahifada pullik obuna yashirinib qolmasin. Noma'lum obuna ham rad etiladi.
  if ((data.result.length > 0 && typeof data.result_info?.total_count !== 'number')
    || (data.result_info?.total_count ?? 0) !== data.result.length || data.result.some(
    (item) => !['free', 'workers_free', 'teams_free'].includes(item?.rate_plan?.id?.toLowerCase() ?? ''),
  )) {
    throw new Error("Pullik yoki noma'lum Cloudflare obunasi: faqat bepul Workers hisobida rasm chiziladi.");
  }
}

/** Bitta rasm chizadi. Xato matnida kalit va hisob raqami bo'lmaydi: jarayon logi ochiq. */
export async function drawWithCloudflare(
  prompt: string,
  model: string,
  { accountId, token }: CloudflareCredentials,
  timeoutMs = 120_000,
): Promise<Uint8Array> {
  if (!Object.values(CLOUDFLARE_COVER_MODELS).some((allowed) => allowed === model)) throw new Error('Cloudflare rasm modeli ruxsat etilmagan');
  await requireCloudflareFreePlan({ accountId, token });
  const form = new FormData();
  form.set('prompt', prompt);
  form.set('width', '1344');
  form.set('height', '768');
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
    redirect: 'manual',
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = (await response.json().catch(() => null)) as {
    result?: { image?: string };
    errors?: Array<{ code?: number; message?: string }>;
  } | null;
  const image = data?.result?.image;
  if (!response.ok || !image) {
    const reason = data?.errors?.map((error) => `${error.code ?? ''} ${error.message ?? ''}`.trim()).join('; ') || "rasm yo'q";
    throw new Error(`Cloudflare AI ${response.status}: ${reason.replaceAll(accountId, '***').replaceAll(token, '***')}`);
  }
  return decodeBase64(image);
}
