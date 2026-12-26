// Bepul rassom sinovi: bitta maqolaga Cloudflare AI'ning ikki modelida bittadan rasm chizadi (docs/BLOG-AVTOMAT.md).
// Sanity, Drive va saytga hech narsa yozmaydi: rasmlar faqat papkaga tushadi.
//   npx tsx scripts/blog-cover-trial.ts <papka>
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildCoverPrompt } from '../src/lib/blog-autopilot/cover';
import { CLOUDFLARE_COVER_MODELS, drawWithCloudflare } from '../src/lib/blog-autopilot/cloudflare-image';

const POST = { title: 'Kompaniya nomi tanlashda 7 ta asosiy xato' };

async function main() {
  const folder = process.argv[2];
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!folder) throw new Error('papka nomi kerak');
  if (!accountId || !token) throw new Error("CLOUDFLARE_ACCOUNT_ID yoki CLOUDFLARE_API_TOKEN yo'q");
  mkdirSync(folder, { recursive: true });
  const prompt = buildCoverPrompt(POST);
  for (const [name, model] of Object.entries(CLOUDFLARE_COVER_MODELS)) {
    try {
      const bytes = await drawWithCloudflare(prompt, model, { accountId, token });
      writeFileSync(join(folder, `${name}.jpg`), bytes);
      console.log(`${name}: chizildi, ${Math.round(bytes.length / 1024)} KB`);
    } catch (error) {
      console.log(`::error::${name}: ${String(error instanceof Error ? error.message : error).replace(/[\r\n]+/g, ' ').replaceAll('::', '').slice(0, 300)}`);
      process.exitCode = 1;
    }
  }
}

main().catch((error) => {
  console.error(`::error::${String(error instanceof Error ? error.message : error).replace(/[\r\n]+/g, ' ').slice(0, 200)}`);
  process.exitCode = 1;
});
