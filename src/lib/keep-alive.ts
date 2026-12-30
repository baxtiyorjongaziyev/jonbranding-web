/**
 * Javob ketgach yoki mijoz sahifani yopgach ham ishni oxiriga yetkazadi.
 * Cloudflare uzilgan so'rovning ishini to'xtatadi, `waitUntil` esa unga yana 30 soniya beradi.
 * Cloudflare'dan tashqarida (lokal, test) hech narsa qilmaydi.
 */
export async function keepAlive(work: Promise<unknown>): Promise<void> {
  const settled = work.catch(() => undefined);
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    getCloudflareContext().ctx.waitUntil(settled);
  } catch {
    // Worker konteksti yo'q.
  }
}
