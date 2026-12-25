/**
 * "Nomingiz patentdan o'tadimi?" chek-listi: 4 tilda PDF va muqova rasmi.
 * Matn manbasi: src/locales/resources/patent-check.json va patent-check-pdf.json. Matn o'zgarsa, qayta ishga tushiring:
 *   node scripts/build-patent-check-pdf.mjs   (boshqa Chromium: CHROMIUM_PATH=/yo'l)
 * Kerak: Playwright Chromium, internet (sayt shrifti Inter Tight Google Fonts'dan) va xitoycha shrift (WenQuanYi).
 */
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const sharp = require('sharp');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => JSON.parse(readFileSync(path.join(root, 'src/locales/resources', name), 'utf8'));
const copy = read('patent-check.json');
const pdfCopy = read('patent-check-pdf.json');
const logo = readFileSync(path.join(root, 'public/assets/logos/logo-black.svg'), 'utf8');
// Muqova rasmi ochiq, PDF esa telefon qoldirgan odamga (src/lib/pdf-access.ts).
const coverDir = path.join(root, 'public/assets/magnets');
const pdfDir = path.join(root, 'public/magnets');
for (const dir of [coverDir, pdfDir]) mkdirSync(dir, { recursive: true });

/** Har savolning qonundagi bandi (267-II, 10-modda); savollar tartibi bilan bir xil. */
const LAW_POINTS = ['8', '5–7', '9–10', '1–4', '12', '13', '13', '14'];
const GROUP_START = { 0: 0, 5: 1 };

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const site = (lang, campaign) =>
  `https://www.jonbranding.uz${lang === 'uz' ? '' : `/${lang}`}/xizmatlar/patent?utm_source=pdf&utm_medium=lead_magnet&utm_campaign=${campaign}`;

const FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;600;700&display=block">';

const css = `
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: "Inter Tight", "WenQuanYi Zen Hei", sans-serif; color: #0A0B0E; -webkit-print-color-adjust: exact; font-size: 10pt; line-height: 1.45; letter-spacing: 0.008em; }
  a { color: inherit; text-decoration: none; }
  .page { width: 210mm; height: 297mm; padding: 14mm 17mm 11mm; position: relative; overflow: hidden; break-after: page; display: flex; flex-direction: column; }
  .page:last-child { break-after: auto; }
  header { display: flex; justify-content: space-between; align-items: center; }
  header svg { height: 6.2mm; width: auto; display: block; }
  header span { color: #2554FF; font-weight: 600; font-size: 8.6pt; }
  h1 { font-size: 27pt; line-height: 1.08; letter-spacing: -0.03em; font-weight: 700; margin-top: 7.5mm; max-width: 160mm; text-wrap: balance; }
  .how { margin-top: 3.5mm; max-width: 150mm; color: #4B5563; }
  .field { margin-top: 5mm; display: flex; align-items: flex-end; gap: 4mm; font-weight: 600; }
  .field i { flex: 1; border-bottom: 0.35mm solid #0A0B0E; height: 6mm; }
  .grid { display: grid; grid-template-columns: 8mm 1fr 15mm 19mm; column-gap: 3mm; }
  .group { margin-top: 4.5mm; padding-bottom: 1.4mm; border-bottom: 0.35mm solid #0A0B0E; font-size: 8.4pt; font-weight: 600; align-items: end; }
  .group b { grid-column: 1 / 3; font-size: 10.5pt; }
  .group span { text-align: center; color: #4B5563; line-height: 1.15; }
  .item { padding: 2.1mm 0; border-bottom: 0.2mm solid #D1D5DB; align-items: start; }
  .item > .n { color: #2554FF; font-weight: 700; font-size: 11pt; line-height: 1.3; }
  .item strong { display: block; font-size: 11pt; line-height: 1.3; }
  .item p { color: #374151; font-size: 9.4pt; line-height: 1.4; margin-top: 0.4mm; }
  .item em { font-style: normal; color: #6B7280; font-size: 7.8pt; white-space: nowrap; }
  .box { width: 5mm; height: 5mm; border: 0.35mm solid #0A0B0E; border-radius: 1mm; margin: 0.6mm auto 0; }
  footer { margin-top: auto; display: flex; justify-content: space-between; color: #6B7280; font-size: 7.6pt; }
  h2 { font-size: 17pt; letter-spacing: -0.02em; line-height: 1.15; margin-bottom: 3.5mm; }
  section + section { margin-top: 9mm; }
  .res { display: grid; grid-template-columns: 50mm 1fr; column-gap: 6mm; padding: 3.2mm 0; border-top: 0.2mm solid #D1D5DB; }
  .res b { font-size: 10.4pt; line-height: 1.3; }
  .res p, .muted { color: #374151; }
  .res b a { color: #2554FF; }
  .muted { color: #6B7280; font-size: 8.6pt; margin-top: 1.5mm; }
  .case { max-width: 150mm; font-size: 10.6pt; }
  .cta { background: #0A0B0E; color: #fff; border-radius: 5mm; padding: 8mm 9mm; margin-top: 10mm; display: flex; justify-content: space-between; align-items: center; gap: 8mm; }
  .cta h2 { margin-bottom: 1.5mm; }
  .cta p { color: #D1D5DB; max-width: 92mm; }
  .btn { background: #2554FF; border-radius: 99mm; padding: 3.2mm 6mm; font-weight: 600; white-space: nowrap; }
  .src { margin-top: auto; margin-bottom: 5mm; color: #6B7280; font-size: 7.4pt; line-height: 1.45; }
  .src + footer { margin-top: 0; }
`;

function html(lang) {
  const t = copy[lang];
  const p = pdfCopy[lang];
  const law = (points) => esc(p.law.replace('{article}', '10').replace('{points}', points));
  const items = p.items
    .map(([title, text], i) => {
      const group = i in GROUP_START
        ? `<div class="grid group"><b>${esc(p.groups[GROUP_START[i]])}</b><span>${esc(p.clean)}</span><span>${esc(p.doubt)}</span></div>`
        : '';
      return `${group}<div class="grid item"><span class="n">${i + 1}</span><div><strong>${esc(title)}</strong><p>${esc(text)} <em>${law(LAW_POINTS[i])}</em></p></div><div class="box"></div><div class="box"></div></div>`;
    })
    .join('');
  const foot = (n) => `<footer><span>${esc(t.title)}</span><span>jonbranding.uz · ${n} / 2</span></footer>`;
  const head = `<header>${logo}<span>${esc(t.kicker)}</span></header>`;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(t.title)} · Jon Branding</title>${FONT}<style>${css}</style></head><body>
  <div class="page">${head}<h1>${esc(t.title)}</h1><p class="how">${esc(p.how)}</p>
    <div class="field"><span>${esc(p.field)}</span><i></i></div>${items}${foot(1)}</div>
  <div class="page">${head}
    <section style="margin-top:11mm"><h2>${esc(p.resultTitle)}</h2>${p.results.map(([b, x]) => `<div class="res"><b>${esc(b)}</b><p>${esc(x)}</p></div>`).join('')}</section>
    <section><h2>${esc(p.searchTitle)}</h2>${p.search.map(([b, x]) => `<div class="res"><b><a href="https://${b}">${esc(b)}</a></b><p>${esc(x)}</p></div>`).join('')}<p class="muted">${esc(p.searchNote)}</p></section>
    <section><h2>${esc(p.caseTitle)}</h2><p class="case">${esc(p.case)}</p></section>
    <div class="cta"><div><h2>${esc(p.ctaTitle)}</h2><p>${esc(p.cta)}</p></div><a class="btn" href="${site(lang, 'patent_check')}">jonbranding.uz</a></div>
    <p class="src">${esc(p.source)}</p>${foot(2)}</div>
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
    const overflow = await page.$$eval('.page', (pages) => pages.map((el) => el.scrollHeight - el.clientHeight));
    if (overflow.some((px) => px > 0)) throw new Error(`${lang}: matn sahifaga sig'madi (${overflow.join(', ')} px)`);
    await page.pdf({ path: path.join(pdfDir, `nom-patent-${lang}.pdf`), format: 'A4', printBackground: true, tagged: true });
    // Muqova ochiq turadi: dastlabki 2 savol o'qiladi, qolgani telefon qoldirgan odamga PDF'da.
    await page.$$eval('.page:first-child .item', (items) => items.slice(2).forEach((el) => { el.style.filter = 'blur(6px)'; }));
    const shot = await page.locator('.page').first().screenshot();
    await sharp(shot).resize({ width: 640 }).webp({ quality: 82 }).toFile(path.join(coverDir, `nom-patent-muqova-${lang}.webp`));
    console.log(lang, 'ok', overflow);
  }
} finally {
  await browser.close();
}
