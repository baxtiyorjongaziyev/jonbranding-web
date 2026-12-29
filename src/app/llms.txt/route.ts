import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getSiteContacts } from '@/lib/site-contacts';
import { currentPrices } from '@/lib/sales-content/published';
import { renderRates } from '@/lib/sales-content/catalog';

export const dynamic = 'force-static';

export async function GET() {
  const contacts = await getSiteContacts();
  const template = readFileSync(join(process.cwd(), 'src/data/llms-template.md'), 'utf8');
  const text = renderRates(template, currentPrices)
    .replace('{contact:phone}', contacts.phoneE164)
    .replace('{contact:direct}', contacts.telegramContactHandle)
    .replace('{contact:channel}', contacts.telegramChannelHandle);
  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
