// Blog muqovalari generatori: bitta uslub (oq fon, siyoh belgi, ko'k aksent).
// Har xizmatga bitta belgi, har belgiga VARIANTS ta kompozitsiya. Natija:
// public/images/blog-covers/{kalit}-{n}.png (1200x630 — OG uchun ham shu fayl).
// Ishga tushirish: node scripts/generate-blog-covers.mjs
// Kalitlar va variantlar soni src/lib/blog-cover.ts bilan bir xil bo'lishi shart (test tekshiradi).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const INK = '#0A0B0E';
const BLUE = '#2554FF';
const WHITE = '#FFFFFF';
const W = 1200;
const H = 630;
export const VARIANTS = 8;
const st = (color, width = 24, fill = 'none') => `fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;

// Belgilar (0,0) markazli, taxminan 360x360 maydonda chiziladi.
const GLYPHS = {
  'logo-dizayni': `<circle r="150" ${st(INK)}/><rect x="-10" y="-10" width="170" height="170" rx="18" fill="${BLUE}"/><circle r="150" ${st(INK)}/><line x1="-150" y1="0" x2="150" y2="0" stroke="${INK}" stroke-width="4" opacity=".35"/><line x1="0" y1="-150" x2="0" y2="150" stroke="${INK}" stroke-width="4" opacity=".35"/>`,
  'qadoq-dizayni': `<polygon points="0,-170 150,-90 0,-10 -150,-90" fill="${BLUE}"/><polygon points="-150,-90 0,-10 0,170 -150,90" fill="${INK}"/><polygon points="150,-90 0,-10 0,170 150,90" ${st(INK)}/><line x1="75" y1="-50" x2="75" y2="130" stroke="${INK}" stroke-width="12"/>`,
  patent: `<path d="M0,-175 L145,-115 V15 C145,105 75,160 0,185 C-75,160 -145,105 -145,15 V-115 Z" ${st(INK)}/><polyline points="-65,5 -15,55 75,-55" ${st(BLUE, 34)}/>`,
  brandbook: `<rect x="-170" y="-130" width="170" height="260" rx="10" ${st(INK)}/><rect x="0" y="-130" width="170" height="260" rx="10" fill="${INK}"/><rect x="95" y="-130" width="44" height="120" fill="${BLUE}"/><line x1="-125" y1="-70" x2="-45" y2="-70" ${st(INK, 14)}/><line x1="-125" y1="-20" x2="-45" y2="-20" ${st(INK, 14)}/><line x1="-125" y1="30" x2="-80" y2="30" ${st(INK, 14)}/>`,
  neyming: `<rect x="-190" y="-85" width="380" height="170" rx="28" ${st(INK)}/><line x1="-130" y1="0" x2="-20" y2="0" ${st(INK, 30)}/><line x1="10" y1="0" x2="60" y2="0" ${st(INK, 30)}/><line x1="105" y1="-48" x2="105" y2="48" ${st(BLUE, 20)}/>`,
  'firmenniy-stil': `<g transform="rotate(-10)"><rect x="-190" y="-70" width="270" height="170" rx="16" fill="${INK}"/><circle cx="-135" cy="-15" r="26" fill="${BLUE}"/><line x1="-150" y1="55" x2="-40" y2="55" stroke="${WHITE}" stroke-width="12" stroke-linecap="round"/></g><g transform="rotate(8)"><rect x="-30" y="-150" width="200" height="260" rx="12" ${st(INK, 24, WHITE)}/><circle cx="20" cy="-100" r="18" fill="${BLUE}"/><line x1="10" y1="-40" x2="130" y2="-40" ${st(INK, 12)}/><line x1="10" y1="5" x2="130" y2="5" ${st(INK, 12)}/><line x1="10" y1="50" x2="85" y2="50" ${st(INK, 12)}/></g>`,
  'posm-materiallar': `<rect x="-95" y="-180" width="190" height="300" rx="10" ${st(INK)}/><circle cx="0" cy="-70" r="55" fill="${BLUE}"/><line x1="-50" y1="35" x2="50" y2="35" ${st(INK, 14)}/><line x1="-50" y1="75" x2="20" y2="75" ${st(INK, 14)}/><line x1="0" y1="120" x2="0" y2="170" ${st(INK)}/><line x1="-120" y1="175" x2="120" y2="175" ${st(INK)}/>`,
  'car-wrap-design': `<path d="M-200,70 V-40 C-200,-90 -170,-110 -130,-110 H40 C80,-110 100,-90 125,-55 L185,-30 C198,-24 205,-12 205,5 V70 Z" fill="${INK}"/><polygon points="-110,70 -20,-110 60,-110 -30,70" fill="${BLUE}"/><path d="M60,-80 H40 V-35 H112 C100,-62 85,-80 60,-80 Z" fill="${WHITE}"/><circle cx="-115" cy="75" r="46" ${st(INK, 24, WHITE)}/><circle cx="115" cy="75" r="46" ${st(INK, 24, WHITE)}/>`,
  targeting: `<circle r="170" ${st(INK)}/><circle r="100" ${st(INK)}/><circle r="34" fill="${BLUE}"/><line x1="40" y1="-40" x2="190" y2="-190" ${st(BLUE)}/><polyline points="110,-190 190,-190 190,-110" ${st(BLUE)}/>`,
  general: `<path d="M-170,170 V-10 A180,180 0 0 1 10,-170 H170 V10 A180,180 0 0 1 -10,170 Z" ${st(INK)}/><circle cx="0" cy="0" r="62" fill="${BLUE}"/><rect x="-170" y="-170" width="90" height="90" rx="12" fill="${INK}"/>`,
};
export const COVER_KEYS = Object.keys(GLYPHS);

const MOTIFS = {
  dots: () => { let s = ''; for (let y = 60; y < H; y += 60) for (let x = 60; x < W; x += 60) s += `<circle cx="${x}" cy="${y}" r="4" fill="${INK}" opacity=".12"/>`; return s; },
  rings: (cx) => [260, 380, 500, 620].map((r) => `<circle cx="${cx}" cy="${H / 2}" r="${r}" fill="none" stroke="${INK}" stroke-width="2" opacity=".1"/>`).join(''),
  lines: () => { let s = ''; for (let x = -H; x < W; x += 56) s += `<line x1="${x}" y1="${H}" x2="${x + H}" y2="0" stroke="${INK}" stroke-width="2" opacity=".07"/>`; return s; },
  grid: () => { let s = ''; for (let x = 100; x < W; x += 100) s += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${INK}" stroke-width="1.5" opacity=".08"/>`; for (let y = 105; y < H; y += 105) s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${INK}" stroke-width="1.5" opacity=".08"/>`; return s; },
};
// Har variant: belgi joyi (telefonda yon tomoni kesiladi — markazga yaqin), fon naqshi va aksent shakli.
const LAYOUTS = [
  { x: 600, motif: 'dots', accent: 'bar-left' },
  { x: 700, motif: 'rings', accent: 'disc-left' },
  { x: 500, motif: 'lines', accent: 'quarter-right' },
  { x: 600, motif: 'grid', accent: 'corner' },
  { x: 700, motif: 'dots', accent: 'bar-left' },
  { x: 500, motif: 'rings', accent: 'disc-right' },
  { x: 600, motif: 'lines', accent: 'corner' },
  { x: 700, motif: 'grid', accent: 'quarter-left' },
];
const ACCENTS = {
  'bar-left': `<rect x="0" y="0" width="28" height="${H}" fill="${BLUE}"/>`,
  'disc-left': `<circle cx="170" cy="${H - 150}" r="64" fill="${BLUE}"/><circle cx="290" cy="${H - 150}" r="64" fill="none" stroke="${INK}" stroke-width="6"/>`,
  'disc-right': `<circle cx="${W - 170}" cy="150" r="64" fill="${BLUE}"/><circle cx="${W - 290}" cy="150" r="64" fill="none" stroke="${INK}" stroke-width="6"/>`,
  'quarter-right': `<path d="M${W},${H} H${W - 240} A240,240 0 0 1 ${W},${H - 240} Z" fill="${BLUE}"/>`,
  'quarter-left': `<path d="M0,0 H220 A220,220 0 0 1 0,220 Z" fill="${BLUE}"/>`,
  corner: `<rect x="60" y="60" width="84" height="12" fill="${BLUE}"/><rect x="60" y="60" width="12" height="84" fill="${BLUE}"/><rect x="${W - 144}" y="${H - 72}" width="84" height="12" fill="${INK}"/><rect x="${W - 72}" y="${H - 144}" width="12" height="84" fill="${INK}"/>`,
};

export function coverSvg(key, variant) {
  const l = LAYOUTS[(variant - 1) % LAYOUTS.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${WHITE}"/>${MOTIFS[l.motif](l.x)}${ACCENTS[l.accent]}<circle cx="${l.x}" cy="${H / 2}" r="285" fill="${WHITE}"/><g transform="translate(${l.x} ${H / 2}) scale(1.25)">${GLYPHS[key]}</g></svg>`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = path.resolve('public/images/blog-covers');
  fs.mkdirSync(out, { recursive: true });
  let bytes = 0;
  for (const key of COVER_KEYS) for (let v = 1; v <= VARIANTS; v++) {
    const file = path.join(out, `${key}-${v}.png`);
    await sharp(Buffer.from(coverSvg(key, v))).png({ palette: true, colours: 64, compressionLevel: 9 }).toFile(file);
    bytes += fs.statSync(file).size;
  }
  console.log(`blog-covers: ${COVER_KEYS.length * VARIANTS} ta rasm, ${(bytes / 1024).toFixed(0)} KB`);
}
