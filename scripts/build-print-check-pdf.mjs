/**
 * "Bosmaxonaga berishdan oldin" chek-listi: 4 tilda rasmli PDF (3 sahifa) va muqova rasmi.
 * Matn manbasi: src/locales/resources/print-check.json va print-check-pdf.json, chizmalar: print-check-art.mjs.
 * O'zgarsa, qayta ishga tushiring:
 *   node scripts/build-print-check-pdf.mjs   (boshqa Chromium: CHROMIUM_PATH=/yo'l)
 * Kerak: Playwright Chromium, internet (sayt shrifti Inter Tight Google Fonts'dan) va xitoycha shrift (WenQuanYi).
 */
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { art, map } from './print-check-art.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const sharp = require('sharp');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => JSON.parse(readFileSync(path.join(root, 'src/locales/resources', name), 'utf8'));
const copy = read('print-check.json');
const pdfCopy = read('print-check-pdf.json');
const logo = readFileSync(path.join(root, 'public/assets/logos/logo-black.svg'), 'utf8');
// Muqova rasmi ochiq, PDF esa telefon qoldirgan odamga (src/lib/pdf-access.ts).
const coverDir = path.join(root, 'public/assets/magnets');
const pdfDir = path.join(root, 'public/magnets');
for (const dir of [coverDir, pdfDir]) mkdirSync(dir, { recursive: true });

/** Portfolio keysidagi rasmlar: MIRO siroklari (Rash Milk), 4 ta ta'm. Qiymatlar — kesib olinadigan qism, 0–1. */
const photo = async (file, [x, y, w, h], width) => {
  const src = path.join(root, 'public/images/cms/portfolio/rashmilk', file);
  const { width: W, height: H } = await sharp(src).metadata();
  const buf = await sharp(src)
    .extract({ left: Math.round(x * W), top: Math.round(y * H), width: Math.round(w * W), height: Math.round(h * H) })
    .resize({ width }).jpeg({ quality: 86 }).toBuffer();
  return `data:image/jpeg;base64,${buf.toString('base64')}`;
};
const hero = await photo('rashmilk-sirok-2.jpg', [0, 0.12, 1, 0.52], 1000);
const flavours = await Promise.all([5, 3, 4, 6].map((n) => photo(`rashmilk-sirok-${n}.jpg`, [0.27, 0.08, 0.48, 0.86], 460)));

/** Son birligidan ajralib, keyingi qatorga tushmasin: “3 mm”, “6 pt”. */
const glue = (v) => String(v).replace(/(\d) (×|mm|мм|毫米|pt|dpi)/g, '$1\u00a0$2').replace(/× (\d)/g, '×\u00a0$1');
const esc = (v) => glue(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const site = (lang) =>
  `https://www.jonbranding.uz${lang === 'uz' ? '' : `/${lang}`}/xizmatlar/qadoq-dizayni?utm_source=pdf&utm_medium=lead_magnet&utm_campaign=print_check`;

const FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;600;700&display=block">';

const css = `
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: "Inter Tight", "WenQuanYi Zen Hei", sans-serif; color: #0A0B0E; -webkit-print-color-adjust: exact; font-size: 10pt; line-height: 1.45; letter-spacing: 0.008em; }
  a { color: inherit; text-decoration: none; }
  .page { width: 210mm; height: 297mm; padding: 11mm 14mm 9mm; position: relative; overflow: hidden; break-after: page; display: flex; flex-direction: column; }
  .page:last-child { break-after: auto; }
  header { display: flex; justify-content: space-between; align-items: center; }
  header svg { height: 6.2mm; width: auto; display: block; }
  header span { color: #2554FF; font-weight: 600; font-size: 8.6pt; }
  .hero { margin-top: 5mm; height: 52mm; border-radius: 5mm; background: #0A0B0E; color: #fff; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: center; padding: 0 9mm; flex: none; }
  .hero img { position: absolute; right: 0; top: 0; height: 100%; width: 80mm; object-fit: cover; object-position: 40% 30%; }
  .hero::after { content: ""; position: absolute; right: 50mm; top: 0; width: 31mm; height: 100%; background: linear-gradient(90deg, #0A0B0E, rgba(10,11,14,0)); }
  .hero h1, .hero p { position: relative; z-index: 1; max-width: 92mm; }
  h1 { font-size: 27pt; line-height: 1.06; letter-spacing: -0.03em; font-weight: 700; text-wrap: balance; }
  .hero p { margin-top: 2.6mm; color: #D1D5DB; font-size: 9.6pt; line-height: 1.4; }
  .field { margin-top: 3.5mm; display: flex; align-items: flex-end; gap: 4mm; font-weight: 600; flex: none; }
  .field i { flex: 1; border-bottom: 0.35mm solid #0A0B0E; height: 5mm; }
  .cards { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 5mm 6mm; margin-top: 4.5mm; }
  .map { background: #F4F5F7; border-radius: 5mm; margin-top: 5mm; padding: 5mm 8mm 5mm 5mm; display: grid; grid-template-columns: 112mm 1fr; gap: 7mm; align-items: center; flex: none; }
  .map svg { width: 100%; display: block; }
  .map h2 { font-size: 14pt; margin-bottom: 2.6mm; text-wrap: balance; }
  .map li { list-style: none; font-size: 9pt; font-weight: 600; line-height: 1.68; }
  .map li b { color: #2554FF; display: inline-block; width: 5mm; }
  .item { display: flex; flex-direction: column; min-height: 0; }
  .pic { flex: 1; min-height: 34mm; background: #F4F5F7; border-radius: 4mm; overflow: hidden; display: flex; align-items: center; justify-content: center; position: relative; }
  .pic svg { width: 100%; height: 100%; display: block; }
  .item h3 { font-size: 11.6pt; line-height: 1.25; margin-top: 2.6mm; letter-spacing: -0.01em; display: flex; gap: 2mm; }
  .item h3 b { color: #2554FF; }
  .item p { color: #374151; font-size: 8.9pt; line-height: 1.38; margin-top: 0.8mm; }
  .foot { display: flex; align-items: center; gap: 4.5mm; margin-top: 2mm; font-size: 8.4pt; font-weight: 600; }
  .foot span { display: flex; align-items: center; gap: 1.6mm; white-space: nowrap; }
  .box { width: 4.4mm; height: 4.4mm; border: 0.35mm solid #0A0B0E; border-radius: 1mm; }
  .foot em { margin-left: auto; font-style: normal; font-weight: 400; color: #6B7280; font-size: 7.6pt; text-align: right; line-height: 1.2; }
  footer { margin-top: 4mm; display: flex; justify-content: space-between; color: #6B7280; font-size: 7.6pt; flex: none; }
  h2 { font-size: 16pt; letter-spacing: -0.02em; line-height: 1.15; margin-bottom: 3mm; }
  section { margin-top: 10mm; }
  .res { display: grid; grid-template-columns: 7mm 47mm 1fr; column-gap: 3mm; padding: 2.4mm 0; border-top: 0.2mm solid #D1D5DB; align-items: start; }
  .res svg { width: 6mm; height: 6mm; }
  .res b { font-size: 10.2pt; line-height: 1.3; }
  .res p { color: #374151; font-size: 9.4pt; }
  .terms { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }
  .terms div { background: #F4F5F7; border-radius: 4mm; padding: 4mm; }
  .terms svg { height: 13mm; display: block; margin-bottom: 2.4mm; }
  .terms b { font-size: 10.4pt; }
  .terms p { color: #374151; font-size: 8.8pt; line-height: 1.38; margin-top: 0.6mm; }
  .muted { color: #6B7280; font-size: 8.2pt; line-height: 1.4; margin-top: 2.4mm; }
  .case { display: grid; grid-template-columns: 1fr 104mm; border-radius: 5mm; overflow: hidden; background: #000; color: #fff; margin-top: 11mm; }
  .case > div:first-child { padding: 6mm 2mm 6mm 7mm; align-self: center; }
  .case h2 { font-size: 13.5pt; margin-bottom: 1.8mm; }
  .case p { color: #D1D5DB; font-size: 8.9pt; line-height: 1.42; }
  .packs { display: grid; grid-template-columns: repeat(4, 1fr); }
  .packs img { width: 100%; display: block; }
  .cta { background: #2554FF; color: #fff; border-radius: 5mm; padding: 7mm 8mm; margin-top: 6mm; display: flex; justify-content: space-between; align-items: center; gap: 8mm; }
  .cta h2 { margin-bottom: 1mm; }
  .btn { background: #fff; color: #0A0B0E; border-radius: 99mm; padding: 3mm 6mm; font-weight: 600; white-space: nowrap; }
  .src { margin-top: auto; padding-top: 3mm; color: #6B7280; font-size: 7pt; line-height: 1.42; }
  .src + footer { margin-top: 2.5mm; }
`;

const RESULT_ICONS = [
  '<circle cx="12" cy="12" r="11" fill="#2554FF"/><path d="M7 12.5l3.4 3.6 6.6-7.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  '<circle cx="12" cy="12" r="11" fill="#DC2626"/><path d="M9 8v8M15 8v8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
  '<circle cx="12" cy="12" r="11" fill="#0A0B0E"/><path d="M8 16l1-3 6-6 2 2-6 6z" fill="#fff"/>',
].map((d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`);
const pack = (x, y, fill, dash = '') => `<rect x="${x}" y="${y}" width="16" height="24" rx="2" fill="${fill}" stroke="#0A0B0E" stroke-width="1.4" ${dash}/>`;
const TERM_ICONS = [
  // Buyurtma (to'la) va undan ortiq chiqqan nusxa (uzuq chiziq).
  `${[0, 1, 2].map((i) => pack(2 + i * 20, 10, '#2554FF')).join('')}${pack(62, 10, 'none', 'stroke-dasharray="3 2.5"')}<path d="M70 18v8M66 22h8" stroke="#0A0B0E" stroke-width="1.8" stroke-linecap="round"/>`,
  // Bittasining rangi va bosmasi buzilgan.
  `${pack(2, 10, '#2554FF')}${pack(22, 10, '#2554FF')}${pack(42, 10, '#93A7E8')}<path d="M46 18l8 8m0-8l-8 8" stroke="#DC2626" stroke-width="2.4" stroke-linecap="round"/>`,
  // Kesish qolipi va to'rtta bosma forma.
  `<path d="M3 16h10v-6h14v6h10v14H27v6H13v-6H3z" fill="none" stroke="#0A0B0E" stroke-width="2" stroke-linejoin="round"/>${['#00A0DF', '#D6007F', '#F6E500', '#0A0B0E'].map((c, i) => `<rect x="${46 + i * 7}" y="${8 + i * 3}" width="18" height="20" rx="1.5" fill="${c}" stroke="#fff"/>`).join('')}`,
].map((d) => `<svg viewBox="0 0 90 44" aria-hidden="true">${d}</svg>`);

function html(lang) {
  const t = copy[lang];
  const p = pdfCopy[lang];
  const card = ([title, text, who], i) => `<article class="item"><div class="pic">${art(i, p.art)}</div>
    <h3><b>${i + 1}</b>${esc(title)}</h3><p>${esc(text)}</p>
    <div class="foot"><span><i class="box"></i>${esc(p.clean)}</span><span><i class="box"></i>${esc(p.doubt)}</span><em>${esc(who)}</em></div></article>`;
  const cards = (from, to) => `<div class="cards">${p.items.slice(from, to).map((item, i) => card(item, from + i)).join('')}</div>`;
  const foot = (n) => `<footer><span>${esc(t.title)}</span><span>jonbranding.uz · ${n} / 3</span></footer>`;
  const head = `<header>${logo}<span>${esc(t.kicker)}</span></header>`;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(t.title)} · Jon Branding</title>${FONT}<style>${css}</style></head><body>
  <div class="page">${head}<div class="hero"><img src="${hero}" alt=""><h1>${esc(t.title)}</h1><p>${esc(p.how)}</p></div>
    <div class="field"><span>${esc(p.field)}</span><i></i></div>${cards(0, 4)}${foot(1)}</div>
  <div class="page">${head}<div class="map">${map()}<div><h2>${esc(p.mapTitle)}</h2><ul>${p.map.map((x, i) => `<li><b>${i + 1}</b>${esc(x)}</li>`).join('')}</ul></div></div>${cards(4, 8)}${foot(2)}</div>
  <div class="page">${head}
    <section><h2>${esc(p.resultTitle)}</h2>${p.results.map(([b, x], i) => `<div class="res">${RESULT_ICONS[i]}<b>${esc(b)}</b><p>${esc(x)}</p></div>`).join('')}</section>
    <section><h2>${esc(p.termsTitle)}</h2><div class="terms">${p.terms.map(([b, x], i) => `<div>${TERM_ICONS[i]}<b>${esc(b)}</b><p>${esc(x)}</p></div>`).join('')}</div><p class="muted">${esc(p.termsNote)}</p></section>
    <div class="case"><div><h2>${esc(p.caseTitle)}</h2><p>${esc(p.case)}</p></div><div class="packs">${flavours.map((src) => `<img src="${src}" alt="">`).join('')}</div></div>
    <div class="cta"><div><h2>${esc(p.ctaTitle)}</h2><p>${esc(p.cta)}</p></div><a class="btn" href="${site(lang)}">jonbranding.uz</a></div>
    <p class="src">${esc(p.source)}</p>${foot(3)}</div>
  </body></html>`;
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  for (const lang of Object.keys(copy)) {
    await page.setContent(html(lang), { waitUntil: 'load' });
    const fontOk = await page.evaluate(async () => {
      await Promise.all(['400', '600', '700'].map((w) => document.fonts.load(`${w} 12px "Inter Tight"`, 'Aa Жж')));
      await document.fonts.ready;
      return [...document.fonts].some((f) => f.family.includes('Inter Tight') && f.status === 'loaded');
    });
    if (!fontOk) throw new Error('Inter Tight yuklanmadi');
    // Sahifadan toshgan matn PDF'da jimgina kesilib qolmasin.
    const overflow = await page.$$eval('.page, .item', (els) => els.map((el) => el.scrollHeight - el.clientHeight));
    if (overflow.some((px) => px > 1)) throw new Error(`${lang}: matn sig'madi (${overflow.join(', ')} px)`);
    await page.pdf({ path: path.join(pdfDir, `bosmaxona-${lang}.pdf`), format: 'A4', printBackground: true, tagged: true });
    // Muqova ochiq turadi: dastlabki 2 savol o'qiladi, qolgani telefon qoldirgan odamga PDF'da.
    await page.$$eval('.page:first-child .item', (items) => items.slice(2).forEach((el) => { el.style.filter = 'blur(6px)'; }));
    const shot = await page.locator('.page').first().screenshot();
    await sharp(shot).resize({ width: 640 }).webp({ quality: 82 }).toFile(path.join(coverDir, `bosmaxona-muqova-${lang}.webp`));
    console.log(lang, 'ok');
  }
} finally {
  await browser.close();
}
