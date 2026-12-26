import { decodeBase64 } from './cover';

// Cloudflare Workers AI bilan muqova chizish: kuniga 10 000 neyron bepul, kompyuter va brauzer kerak emas.
// Bitta 1344x768 rasm: 9B — taxminan 1 370 neyron, 4B — taxminan 108 (2026-12 narx sahifasi).
export const CLOUDFLARE_COVER_MODELS = {
  '9b': '@cf/black-forest-labs/flux-2-klein-9b',
  '4b': '@cf/black-forest-labs/flux-2-klein-4b',
} as const;

export interface CloudflareCredentials {
  accountId: string;
  token: string;
}

/** Bitta rasm chizadi. Xato matnida kalit va hisob raqami bo'lmaydi: jarayon logi ochiq. */
export async function drawWithCloudflare(
  prompt: string,
  model: string,
  { accountId, token }: CloudflareCredentials,
  timeoutMs = 120_000,
): Promise<Uint8Array> {
  const form = new FormData();
  form.set('prompt', prompt);
  form.set('width', '1344');
  form.set('height', '768');
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = (await response.json().catch(() => null)) as {
    result?: { image?: string };
    errors?: Array<{ code?: number; message?: string }>;
  } | null;
  const image = data?.result?.image;
  if (!response.ok || !image) {
    const reason = data?.errors?.map((error) => `${error.code ?? ''} ${error.message ?? ''}`.trim()).join('; ') || "rasm yo'q";
    throw new Error(`Cloudflare AI ${response.status}: ${reason.replaceAll(accountId, '***')}`);
  }
  return decodeBase64(image);
}
