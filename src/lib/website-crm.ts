export type WebsiteOrder = { name: string; phone: string; note: string };

export async function deliverWebsiteOrder(order: WebsiteOrder, secret?: string) {
  if (!secret?.trim()) throw new Error('Website CRM credential missing');
  const result = await fetch('https://oisha.jonbranding.uz/api/leads', {
    method: 'POST',
    redirect: 'manual',
    signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + secret.trim() },
    body: JSON.stringify(order),
  });
  if (!result.ok) throw new Error('Oisha lead delivery HTTP ' + result.status);
  const receipt = await result.json() as { status?: string; lead_id?: number };
  if (receipt?.status !== 'success' || typeof receipt.lead_id !== 'number'
    || !Number.isSafeInteger(receipt.lead_id) || receipt.lead_id <= 0) {
    throw new Error('Oisha did not confirm an amoCRM lead ID');
  }
  return receipt.lead_id;
}

export async function retryWebsiteOrders(batch: {
  messages: { body: WebsiteOrder; ack(): void; retry(): void }[];
}, env: { OISHA_WEBSITE_LEAD_SECRET?: string }) {
  for (const message of batch.messages) {
    try {
      await deliverWebsiteOrder(message.body, env.OISHA_WEBSITE_LEAD_SECRET);
      message.ack();
    } catch {
      message.retry();
    }
  }
}
