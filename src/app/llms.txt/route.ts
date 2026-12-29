import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { currentPrices } from '@/lib/sales-content/published';
import { renderRates } from '@/lib/sales-content/catalog';

export const dynamic = 'force-static';

export function GET() {
  const template = readFileSync(join(process.cwd(), 'src/data/llms-template.md'), 'utf8');
  return new Response(renderRates(template, currentPrices), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
