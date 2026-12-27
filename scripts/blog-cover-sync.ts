// Drive papkasidagi yangi blog muqovalariga original logoni bosib, saytga qo'yadi (docs/BLOG-AVTOMAT.md).
// GitHub Actions'da ishlaydi (.github/workflows/blog-cover-logo.yml): Worker'ning bepul tarifida CPU yetmaydi.
//
//   npx tsx scripts/blog-cover-sync.ts                          — Drive → logo → Sanity
//   npx tsx scripts/blog-cover-sync.ts --dry-run                — hech narsa yozmaydi, faqat hisobot
//   npx tsx scripts/blog-cover-sync.ts --preview rasm.jpg natija.jpg  — bitta rasmni kalitsiz sinash
import { readFileSync } from 'node:fs';
import { createClient } from '@sanity/client';
import sharp from 'sharp';
import { findLogoPlace, printLogo, type LogoMask } from '../src/lib/blog-autopilot/cover-logo';
import markdownIndex from '../src/lib/blog-markdown-index.json';
import { DRIVE_COVER_KEY_ENV, syncDriveCovers, type DriveCoverWriter, type DriveSyncResult, type PreparedCover } from '../src/lib/blog-autopilot/drive-covers';
import { syncCloudflareCovers, type CloudflareCoverWriter } from '../src/lib/blog-autopilot/cloudflare-covers';
import { requireCloudflareFreePlan } from '../src/lib/blog-autopilot/cloudflare-image';

const SITE = 'https://www.jonbranding.uz';
/** GitHub IP'lariga www ba'zan 403 (challenge) beradi — cron-cloudflare.yml bilan bir xil zaxira. */
const WORKER = 'https://jonbranding-web.baxtiyorjongaziyev.workers.dev';
const PER_RUN = 10;
/** Shuncha marta chizilgan rasmda ham joy topilmasa, logosiz chiqadi: maqola suratsiz qolmasin. */
const MAX_DRAWINGS = 2;

/** Ochiq logga tashqi matn buyruq (`::...::`) yoki yangi qator bo'lib tushmasin. */
const clean = (text: unknown) => String(text).replace(/[^\w.@ ()'?:,/-]/g, '').replaceAll('::', '').slice(0, 200);

async function loadLogo(): Promise<LogoMask> {
  const { data, info } = await sharp('public/assets/logos/logo-white.svg', { density: 180 })
    .resize({ width: 2400 })
    .ensureAlpha()
    .extractChannel(3)
    .trim({ threshold: 4 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data: Float32Array.from({ length: info.width * info.height }, (_, i) => data[i * info.channels] / 255), width: info.width, height: info.height };
}

/** Logo bosilgan JPEG; bo'sh ko'k yuza topilmasa — null. */
async function withLogo(bytes: Uint8Array, logo: LogoMask): Promise<Buffer | null> {
  const { data, info } = await sharp(bytes).rotate().flatten({ background: '#ffffff' }).toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const image = { data, width: info.width, height: info.height };
  const place = findLogoPlace(image, logo.width / logo.height);
  if (!place) return null;
  const printed = printLogo(image, logo, place);
  return sharp(Buffer.from(printed.data.buffer), { raw: { width: printed.width, height: printed.height, channels: 3 } })
    .jpeg({ quality: 93, chromaSubsampling: '4:4:4' })
    .toBuffer();
}

/**
 * Sayt keshini yangilaydi va egasiga Telegram xabarini yuboradi — ikkalasini Worker qiladi: Telegram kaliti o'sha yerda,
 * GitHub'da yo'q. `covers=1` shart: usiz /api/blog-agent maqola yozishga o'tib ketadi.
 */
async function reportToSite(result: Pick<DriveSyncResult, 'done' | 'plain'>, quiet = false) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return console.log("::warning::CRON_SECRET yo'q: sayt keshi yangilanmadi, Telegram xabari yuborilmadi.");
  if (quiet) {
    // Mavjud cache-only API: maqola/Drive ishlovi va tashqi xabar yuborish yo'q.
    for (const origin of [SITE, WORKER]) {
      const response = await fetch(`${origin}/api/revalidate`, {
        method: 'POST', headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags: ['sanity:post', 'sanity:all'] }), redirect: 'manual', signal: AbortSignal.timeout(60_000),
      }).catch(() => null);
      if (response?.ok && (await response.json().catch(() => null))?.ok === true) return console.log('Muqova keshi yangilandi.');
    }
    return console.log("::warning::Muqova saqlandi, lekin sayt keshi yangilanmadi.");
  }
  const query = new URLSearchParams({
    covers: '1',
    logo: result.done.filter((slug) => !result.plain.includes(slug)).join(','),
    plain: result.plain.join(','),
  });
  for (const origin of [SITE, WORKER]) {
    const response = await fetch(`${origin}/api/blog-agent?${query}`, {
      headers: { Authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(60_000),
    }).catch(() => null);
    if (response?.ok) return console.log('Sayt hisobotni qabul qildi: kesh va Telegram xabari.');
  }
  console.log("::warning::Sayt javob bermadi: muqova kechroq ko'rinadi, Telegram xabari yuborilmadi.");
}

async function main() {
  const args = process.argv.slice(2);
  const logo = await loadLogo();

  const preview = args.indexOf('--preview');
  if (preview >= 0) {
    const [input, output] = args.slice(preview + 1);
    if (!input || !output) throw new Error('--preview rasm.jpg natija.jpg');
    const printed = await withLogo(readFileSync(input), logo);
    if (!printed) throw new Error("bo'sh ko'k yuza topilmadi");
    await sharp(printed).toFile(output);
    return console.log(`Tayyor: ${output}`);
  }

  const dryRun = args.includes('--dry-run');
  const token = process.env.SANITY_TOKEN?.trim();
  if (!token && !dryRun) throw new Error("SANITY_TOKEN yo'q");
  const client = createClient({ projectId: 'h6ymmj0v', dataset: 'production', apiVersion: '2024-04-14', token, useCdn: false, perspective: 'raw' });
  if (args.includes('--cloudflare')) {
    const credentials = { accountId: process.env.CLOUDFLARE_ACCOUNT_ID?.trim() ?? '', token: process.env.CLOUDFLARE_API_TOKEN?.trim() ?? '' };
    if (!credentials.accountId || !credentials.token) throw new Error('Cloudflare AI kalitlari sozlanmagan');
    // --dry-run billing va navbatni tekshiradi, rasm chizmaydi va hech narsa yozmaydi.
    await requireCloudflareFreePlan(credentials);
    const redo = (process.env.REDO_SLUGS ?? '').split(',').map((slug) => slug.trim()).filter((slug) => /^[\w-]{1,150}$/.test(slug));
    const result = await syncCloudflareCovers(client as unknown as CloudflareCoverWriter, PER_RUN, {
      credentials, dryRun, redo, staticPosts: markdownIndex.uz, prepare: (bytes) => withLogo(bytes, logo),
    });
    console.log(`${dryRun ? 'Sinov: ' : ''}4B: reja ${result.planned.length}, qo'yildi ${result.done.length}, qayta chizilsin ${result.redraw.length}, xato ${result.failed.length}, navbatda ${result.remaining}`);
    for (const slug of result.redraw) console.log(clean(`qayta chizilsin: ${slug}`));
    for (const item of result.failed) console.log(`::warning::${clean(item.file)}: ${clean(item.error)}`);
    if (!dryRun && result.done.length) await reportToSite({ done: result.done, plain: [] }, true);
    if (result.failed.length) process.exitCode = 1;
    return;
  }
  if (!process.env[DRIVE_COVER_KEY_ENV]?.trim()) throw new Error(`${DRIVE_COVER_KEY_ENV} yo'q`);
  // Papka manzili bitta joyda turadi: wrangler.jsonc.
  process.env.BLOG_COVER_DRIVE_FOLDER_ID ||= JSON.parse(readFileSync('wrangler.jsonc', 'utf8')).vars.BLOG_COVER_DRIVE_FOLDER_ID;

  const writer = (dryRun
    ? {
        fetch: client.fetch.bind(client),
        assets: { upload: async () => ({ _id: 'dry-run' }) },
        createIfNotExists: async () => undefined,
        patch: () => ({ set: () => ({ commit: async () => undefined }) }),
      }
    : client) as unknown as DriveCoverWriter;

  const prepare = async (image: { bytes: Uint8Array; mimeType: string }, drawing: number): Promise<PreparedCover | null> => {
    const printed = await withLogo(image.bytes, logo);
    if (printed) return { bytes: printed, mimeType: 'image/jpeg', logo: true };
    return drawing >= MAX_DRAWINGS ? { ...image, logo: false } : null;
  };
  const result = await syncDriveCovers(writer, PER_RUN, { prepare, staticPosts: markdownIndex.uz });

  const url = (slug: string) => `${SITE}/blog/${slug}`;
  const lines = [
    ...result.done.filter((slug) => !result.plain.includes(slug)).map((slug) => `✅ logo bilan: ${url(slug)}`),
    ...result.plain.map((slug) => `⚠️ logosiz chiqdi, bo'sh ko'k yuza topilmadi: ${url(slug)}`),
    ...result.failed.map((item) => `⚠️ ${clean(item.file)}: ${clean(item.error)}`),
  ];
  console.log(`${dryRun ? 'Sinov: ' : ''}qo'yildi ${result.done.length}, qayta chizilsin ${result.redraw.length}, xato ${result.failed.length}, navbatda ${result.remaining}`);
  for (const line of [...lines, ...result.redraw.map((slug) => `qayta chizilsin: ${slug}`)]) console.log(clean(line));
  if (dryRun) return;
  if (result.done.length) await reportToSite(result, args.includes('--quiet'));
  if (result.failed.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`::error::${clean(error instanceof Error ? error.message : error)}`);
  process.exitCode = 1;
});
