/** Edge qo'riqchisi 2 soniyadan yosh sessiyani qabul qilmaydi (`intake-session.ts`, minimumAge). */
const NEW_SESSION_WAIT_MS = 2_200;

/**
 * Ariza yuborish. Forma sessiyasi 6 soat yashaydi va IP manzilga bog'langan: sahifa uzoq ochiq
 * tursa yoki odam Wi-Fi'dan mobil internetga o'tsa, qo'riqchi `reload_required` qaytaradi.
 * Shunda sahifa fonda qayta so'raladi (yangi sessiya cookie'si keladi) va xuddi shu ariza
 * bir marta qayta yuboriladi. Rad etilgan ariza serverga yetmagan, dublikat bo'lmaydi.
 */
export async function postLead(url: string, init: RequestInit): Promise<Response> {
  const response = await fetch(url, init);
  if (response.status !== 403) return response;
  const reason: { error?: string } | null = await response.clone().json().catch(() => null);
  if (reason?.error !== 'reload_required') return response;

  try {
    const page = await fetch(window.location.pathname, {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: { Accept: 'text/html' },
      signal: init.signal,
    });
    void page.body?.cancel().catch(() => undefined);
    if (!page.ok) return response;
  } catch {
    return response;
  }

  await new Promise((resolve) => setTimeout(resolve, NEW_SESSION_WAIT_MS));
  return fetch(url, init);
}
