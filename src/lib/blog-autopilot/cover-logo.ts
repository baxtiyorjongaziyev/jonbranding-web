// Muqovadagi ko'k yuzaga original logoni bosish (docs/BLOG-AVTOMAT.md, "Muqovadagi logo").
// Rasm modeli logoni chizmaydi: harflari buziladi. Rassom bitta bo'sh ko'k yuza qoldiradi
// (cover.ts, LOGO_SURFACE), shu modul uni topib, vektor logoni perspektiva va yorug'lik bilan qo'yadi.
// Sof hisob, kutubxonasiz: fayl ochish/yozish scripts/blog-cover-sync.ts da. Worker'da ishlatilmaydi (CPU limiti).

export interface Raster {
  /** RGB, 3 bayt/piksel. */
  data: Uint8Array | Uint8ClampedArray;
  width: number;
  height: number;
}

/** Logoning shaffoflik qatlami, 0..1. */
export interface LogoMask {
  data: Float32Array;
  width: number;
  height: number;
}

export type Point = [number, number];
/** Yuqori-chap, yuqori-o'ng, pastki-o'ng, pastki-chap — logo o'qiladigan yo'nalishda. */
export type Quad = [Point, Point, Point, Point];

export interface LogoPlace {
  quad: Quad;
  /** Yuzaning haqiqiy eni/bo'yi (perspektivasiz). */
  aspect: number;
  /** Logo markazi va eni, yuzaga nisbatan 0..1. */
  cx: number;
  cy: number;
  width: number;
  /** Rasmdagi logo eni, piksel. */
  pixels: number;
}

/** Qidiruv shu enda: tez va shovqinga chidamli. */
const SEARCH_WIDTH = 640;
/** Yuza rasmning kamida shuncha ulushi bo'lsin. */
const MIN_FACE = 0.008;
/** To'rtburchakka o'xshashlik: ko'k maydon / to'rtburchak maydoni. */
const MIN_FILL = 0.8;
/** Juda cho'zilgan ko'k yuza — plyonka ruloni, tasma yoki stend yoni: logo joyi emas. */
const FACE_ASPECT = [0.45, 3.4];
/** Siyoh yostiqchasi kobaltdan binafsharoq: shu tusdan keyin faqat juda toza to'rtburchak olinadi. */
const INK_HUE = 222;
const INK_FILL = 0.92;
/** Logo ostidagi yorug'lik notekisligi: buklama, qirra, qattiq soya yoki yumaloq rulon bo'lsa — katta. */
const MAX_UNEVEN = 0.08;
/** 1920 px enli rasmda logo shundan kichik bo'lsa o'qilmaydi. */
const MIN_LOGO_PIXELS = 105;
/**
 * Logo rasmda asl nisbatidan shuncha marta yassi ko'rinsa — yuza burchaklari noto'g'ri topilgan
 * (2026-12-26, furgon: L shaklidagi ko'k plyonka logoni 3,3 barobar yassilagan). Yaxshi chiqqan 9 ta haqiqiy rasmda ko'pi 1,94.
 */
export const MAX_SQUASH = 2.2;
/** 50 mm linza, to'liq kadr (cover.ts ko'rsatmasi): fokus = 50/36 × rasm eni. */
const FOCAL = 50 / 36;

/** Kobalt ko'k tusi (gradus); ko'k bo'lmasa 0. */
function blueHue(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  if (max !== b || max < 55) return 0;
  const min = Math.min(r, g, b);
  if ((max - min) / max < 0.36) return 0;
  const hue = 240 + (60 * (r - g)) / (max - min);
  // Kunduzgi yorug'likda kobaltning mayda donalari 200° atrofida: qattiq 203° chegarasi
  // yuza markazida soxta teshiklar hosil qilib, logoni pastga surib yuborgan.
  return hue >= 195 && hue <= 246 ? hue : 0;
}

interface SmallImage {
  mask: Uint8Array;
  hue: Float32Array;
  light: Float32Array;
  width: number;
  height: number;
  scale: number;
}

function blueMask(image: Raster): SmallImage {
  const scale = Math.max(1, image.width / SEARCH_WIDTH);
  const width = Math.round(image.width / scale);
  const height = Math.round(image.height / scale);
  const mask = new Uint8Array(width * height);
  const hue = new Float32Array(width * height);
  const light = new Float32Array(width * height);
  for (let y = 0; y < height; y += 1) {
    const y0 = Math.floor(y * scale);
    const y1 = Math.max(y0 + 1, Math.min(image.height, Math.floor((y + 1) * scale)));
    for (let x = 0; x < width; x += 1) {
      const x0 = Math.floor(x * scale);
      const x1 = Math.max(x0 + 1, Math.min(image.width, Math.floor((x + 1) * scale)));
      let r = 0;
      let g = 0;
      let b = 0;
      for (let yy = y0; yy < y1; yy += 1) {
        for (let xx = x0; xx < x1; xx += 1) {
          const i = (yy * image.width + xx) * 3;
          r += image.data[i];
          g += image.data[i + 1];
          b += image.data[i + 2];
        }
      }
      const n = (y1 - y0) * (x1 - x0);
      const at = y * width + x;
      hue[at] = blueHue(r / n, g / n, b / n);
      mask[at] = hue[at] ? 1 : 0;
      light[at] = (r + g + b) / (3 * n);
    }
  }
  return { mask, hue, light, width, height, scale };
}

/** Bog'langan ko'k dog'lar, kattasidan boshlab. */
function blobs(mask: Uint8Array, width: number, height: number, minArea: number): number[][] {
  const seen = new Uint8Array(mask.length);
  const found: number[][] = [];
  for (let start = 0; start < mask.length; start += 1) {
    if (!mask[start] || seen[start]) continue;
    seen[start] = 1;
    const cells = [start];
    for (let head = 0; head < cells.length; head += 1) {
      const at = cells[head];
      const x = at % width;
      for (const next of [x > 0 ? at - 1 : -1, x < width - 1 ? at + 1 : -1, at - width, at + width]) {
        if (next < 0 || next >= mask.length || seen[next] || !mask[next]) continue;
        seen[next] = 1;
        cells.push(next);
      }
    }
    if (cells.length >= minArea) found.push(cells);
  }
  return found.sort((a, b) => b.length - a.length);
}

const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

function convexHull(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Point[]) => {
    const out: Point[] = [];
    for (const p of list) {
      while (out.length > 1 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

const area = (polygon: Point[]) =>
  Math.abs(polygon.reduce((sum, [x, y], i) => {
    const [nx, ny] = polygon[(i + 1) % polygon.length];
    return sum + x * ny - nx * y;
  }, 0)) / 2;

function intersect(a: Point, b: Point, c: Point, d: Point): Point | null {
  const det = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
  if (Math.abs(det) < 1e-9) return null;
  const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / det;
  return t < 1 ? null : [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
}

/** Qavariq shaklni o'rab turgan to'rtburchak: eng kam maydon qo'shadigan qirra navbat bilan olib tashlanadi. */
function enclosingQuad(hull: Point[]): Quad | null {
  const shape = [...hull];
  while (shape.length > 4) {
    let best = -1;
    let bestCost = Infinity;
    let corner: Point | null = null;
    for (let i = 0; i < shape.length; i += 1) {
      const at = (k: number) => shape[(i + k + shape.length) % shape.length];
      const meet = intersect(at(-1), at(0), at(2), at(1));
      // Ikkala qo'shni qirra ham oldinga cho'zilib uchrashsin.
      if (!meet || !intersect(at(2), at(1), at(-1), at(0))) continue;
      const cost = area([at(0), meet, at(1)]);
      if (cost < bestCost) [best, bestCost, corner] = [i, cost, meet];
    }
    if (best < 0 || !corner) return null;
    const next = (best + 1) % shape.length;
    shape[best] = corner;
    shape.splice(next, 1);
  }
  return shape.length === 4 ? (shape as Quad) : null;
}

const length = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Logo to'g'ri o'qilsin: gorizontalga eng yaqin qirra — yuqori, chapdan o'ngga. */
function upright(quad: Quad): Quad {
  const centre = [0, 1].map((k) => quad.reduce((sum, p) => sum + p[k], 0) / 4);
  const ring = [...quad].sort((a, b) => Math.atan2(a[1] - centre[1], a[0] - centre[0]) - Math.atan2(b[1] - centre[1], b[0] - centre[0]));
  let best: Quad = ring as Quad;
  let bestTilt = Infinity;
  for (let i = 0; i < 4; i += 1) {
    const q = [0, 1, 2, 3].map((k) => ring[(i + k) % 4]) as Quad;
    const tilt = Math.abs(Math.atan2(q[1][1] - q[0][1] + q[2][1] - q[3][1], q[1][0] - q[0][0] + q[2][0] - q[3][0]));
    if (tilt < bestTilt) [best, bestTilt] = [q, tilt];
  }
  return best;
}

/** Birlik kvadrat → to'rtburchak gomografiyasi (qatorlab 9 ta son). */
export function homography(quad: Quad): number[] {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = quad;
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const h = (dx1 * sy - sx * dy1) / det;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1];
}

const project = (m: number[], u: number, v: number): Point => {
  const w = m[6] * u + m[7] * v + m[8];
  return [(m[0] * u + m[1] * v + m[2]) / w, (m[3] * u + m[4] * v + m[5]) / w];
};

function invert(m: number[]): number[] {
  const [a, b, c, d, e, f, g, h, i] = m;
  return [e * i - f * h, c * h - b * i, b * f - c * e, f * g - d * i, a * i - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d];
}

/** Yuzaning haqiqiy nisbati: kamera fokusi ma'lum bo'lsa, ikki tomonning fazodagi uzunligi. */
function realAspect(quad: Quad, width: number, height: number): number {
  const f = FOCAL * width;
  const m = homography(quad.map(([x, y]) => [(x - width / 2) / f, (y - height / 2) / f]) as Quad);
  return Math.hypot(m[0], m[3], m[6]) / Math.hypot(m[1], m[4], m[7]);
}

/** Logo ekranda asl eni/bo'yi nisbatidan necha marta yassi (yoki cho'ziq) chiqadi; 1 — buzilmagan. */
export function logoSquash(place: Pick<LogoPlace, 'quad' | 'aspect' | 'cx' | 'cy' | 'width'>, logoAspect: number): number {
  const matrix = homography(place.quad);
  const tall = (place.width * place.aspect) / logoAspect;
  const across = length(project(matrix, place.cx - place.width / 2, place.cy), project(matrix, place.cx + place.width / 2, place.cy));
  const down = length(project(matrix, place.cx, place.cy - tall / 2), project(matrix, place.cx, place.cy + tall / 2));
  const ratio = across / down / logoAspect;
  return Math.max(ratio, 1 / ratio);
}

function plausible(quad: Quad): boolean {
  for (let i = 0; i < 4; i += 1) {
    const [p, a, b] = [quad[i], quad[(i + 3) % 4], quad[(i + 1) % 4]];
    const cos = ((a[0] - p[0]) * (b[0] - p[0]) + (a[1] - p[1]) * (b[1] - p[1])) / (length(p, a) * length(p, b));
    if (!(Math.abs(cos) < 0.92)) return false;
  }
  const ratio = (a: number, b: number) => Math.max(a, b) / Math.min(a, b);
  return ratio(length(quad[0], quad[1]), length(quad[3], quad[2])) < 2.2 && ratio(length(quad[0], quad[3]), length(quad[1], quad[2])) < 2.2;
}

const WIDTHS = [0.62, 0.54, 0.46, 0.38, 0.31];

/** Logo uchun joy: bo'sh ko'k yuza; topilmasa null. `logoAspect` — logo eni/bo'yi. */
export function findLogoPlace(image: Raster, logoAspect: number): LogoPlace | null {
  const { mask, hue, light, width, height, scale } = blueMask(image);
  /** Shu nuqtaning yorug'ligi; ko'k yuzadan tashqarida — manfiy. */
  const lightAt = (x: number, y: number) => {
    const [xi, yi] = [Math.round(x), Math.round(y)];
    const inside = xi >= 0 && yi >= 0 && xi < width && yi < height && mask[yi * width + xi] === 1;
    return inside ? light[yi * width + xi] : -1;
  };
  let best: { place: LogoPlace; score: number } | null = null;
  for (const cells of blobs(mask, width, height, MIN_FACE * width * height).slice(0, 4)) {
    const hull = convexHull(cells.map((at) => [at % width, Math.floor(at / width)]));
    const raw = hull.length >= 4 ? enclosingQuad(hull) : null;
    if (!raw) continue;
    const quad = upright(raw);
    const fill = cells.length / area(quad);
    const meanHue = cells.reduce((sum, at) => sum + hue[at], 0) / cells.length;
    if (fill < (meanHue > INK_HUE ? INK_FILL : MIN_FILL) || !plausible(quad)) continue;
    const aspect = realAspect(quad, width, height);
    if (aspect < FACE_ASPECT[0] || aspect > FACE_ASPECT[1]) continue;
    const matrix = homography(quad);
    const place = fitLogo(matrix, aspect, logoAspect, lightAt);
    if (!place) continue;
    if (logoSquash({ quad, aspect, ...place }, logoAspect) > MAX_SQUASH) continue;
    const pixels = length(project(matrix, place.cx - place.width / 2, place.cy), project(matrix, place.cx + place.width / 2, place.cy)) * scale;
    if (pixels < (MIN_LOGO_PIXELS * image.width) / 1920) continue;
    const score = pixels * fill;
    if (best && best.score >= score) continue;
    const full = quad.map(([x, y]) => [(x + 0.5) * scale, (y + 0.5) * scale]) as Quad;
    best = { place: { quad: full, aspect, ...place, pixels }, score };
  }
  return best?.place ?? null;
}

const GRID_X = 24;
const GRID_Y = 6;

/** Yorug'lik tekis gradientdan qancha chetga chiqadi (o'rtachaga nisbatan). */
function unevenness(values: number[]): number {
  const n = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  let [sx, sy, xx, yy] = [0, 0, 0, 0];
  const at = (k: number) => [(k % (GRID_X + 1)) / GRID_X - 0.5, Math.floor(k / (GRID_X + 1)) / GRID_Y - 0.5];
  values.forEach((value, k) => {
    const [x, y] = at(k);
    sx += x * value;
    sy += y * value;
    xx += x * x;
    yy += y * y;
  });
  const rest = values.reduce((sum, value, k) => {
    const [x, y] = at(k);
    return sum + (value - mean - (sx / xx) * x - (sy / yy) * y) ** 2;
  }, 0);
  return Math.sqrt(rest / n) / (mean || 1);
}

/** Faqat yuza markazi: kerak bo'lsa logo kichrayadi, markaz yaroqsiz bo'lsa rasm rad etiladi. */
function fitLogo(matrix: number[], aspect: number, logoAspect: number, lightAt: (x: number, y: number) => number) {
  const [cx, cy] = [0.5, 0.5];
  for (const width of WIDTHS) {
    const tall = (width * aspect) / logoAspect;
    if (tall > 0.5) continue;
    const halfW = width / 2 + (tall * 0.3) / aspect;
    const halfH = tall * 0.95;
    if (cx - halfW < 0.03 || cx + halfW > 0.97 || cy - halfH < 0.03 || cy + halfH > 0.97) continue;
    const values: number[] = [];
    for (let k = 0; k < (GRID_X + 1) * (GRID_Y + 1); k += 1) {
      const u = cx + ((k % (GRID_X + 1)) / GRID_X - 0.5) * 2 * halfW;
      const v = cy + (Math.floor(k / (GRID_X + 1)) / GRID_Y - 0.5) * 2 * halfH;
      const value = lightAt(...project(matrix, u, v));
      if (value < 0) break;
      values.push(value);
    }
    if (values.length === (GRID_X + 1) * (GRID_Y + 1) && unevenness(values) <= MAX_UNEVEN) return { cx, cy, width };
  }
  return null;
}

function shrink(logo: LogoMask, target: number): LogoMask {
  const k = logo.width / target;
  if (k <= 1) return logo;
  const width = Math.max(1, Math.round(logo.width / k));
  const height = Math.max(1, Math.round(logo.height / k));
  const data = new Float32Array(width * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [x0, x1] = [Math.floor(x * k), Math.min(logo.width, Math.ceil((x + 1) * k))];
      const [y0, y1] = [Math.floor(y * k), Math.min(logo.height, Math.ceil((y + 1) * k))];
      let sum = 0;
      for (let yy = y0; yy < y1; yy += 1) for (let xx = x0; xx < x1; xx += 1) sum += logo.data[yy * logo.width + xx];
      data[y * width + x] = sum / Math.max(1, (x1 - x0) * (y1 - y0));
    }
  }
  return { data, width, height };
}

function blur(source: Float32Array, width: number, height: number, sigma: number): Float32Array {
  const radius = Math.ceil(sigma * 3);
  const kernel = Array.from({ length: radius * 2 + 1 }, (_, i) => Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)));
  const total = kernel.reduce((a, b) => a + b, 0);
  const pass = (input: Float32Array, stepX: number, stepY: number) => {
    const out = new Float32Array(input.length);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        let sum = 0;
        for (let k = -radius; k <= radius; k += 1) {
          const xx = Math.min(width - 1, Math.max(0, x + k * stepX));
          const yy = Math.min(height - 1, Math.max(0, y + k * stepY));
          sum += input[yy * width + xx] * kernel[k + radius];
        }
        out[y * width + x] = sum / total;
      }
    }
    return out;
  };
  return pass(pass(source, 1, 0), 0, 1);
}

/** Bir xil rasm — bir xil natija: donadorlik uchun oddiy tasodif generatori. */
function noise(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const LINEAR = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);

/** Oq bosma: ostidagi mato donasi, yorug'lik va soya saqlanadi, chetida yengil bo'rtma. Nusxa qaytadi. */
export function printLogo(image: Raster, logo: LogoMask, place: LogoPlace): Raster {
  const data = new Uint8ClampedArray(image.data);
  const matrix = homography(place.quad);
  const inverse = invert(matrix);
  const tall = (place.width * place.aspect * logo.height) / logo.width;
  const [left, top] = [place.cx - place.width / 2, place.cy - tall / 2];
  const unit = image.width / 1920;
  const pad = Math.ceil(30 * unit);
  const corners = [[left, top], [left + place.width, top], [left + place.width, top + tall], [left, top + tall]].map(([u, v]) => project(matrix, u, v));
  const x0 = Math.max(0, Math.floor(Math.min(...corners.map((p) => p[0]))) - pad);
  const x1 = Math.min(image.width, Math.ceil(Math.max(...corners.map((p) => p[0]))) + pad);
  const y0 = Math.max(0, Math.floor(Math.min(...corners.map((p) => p[1]))) - pad);
  const y1 = Math.min(image.height, Math.ceil(Math.max(...corners.map((p) => p[1]))) + pad);
  const [w, h] = [x1 - x0, y1 - y0];

  const SS = 3;
  const art = shrink(logo, place.pixels * SS);
  const sample = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= art.width - 1 || y >= art.height - 1) return 0;
    const [xi, yi] = [Math.floor(x), Math.floor(y)];
    const [fx, fy] = [x - xi, y - yi];
    const i = yi * art.width + xi;
    return (art.data[i] * (1 - fx) + art.data[i + 1] * fx) * (1 - fy) + (art.data[i + art.width] * (1 - fx) + art.data[i + art.width + 1] * fx) * fy;
  };
  let coverage: Float32Array = new Float32Array(w * h);
  const light = new Float32Array(w * h);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      let sum = 0;
      for (let s = 0; s < SS * SS; s += 1) {
        const [u, v] = project(inverse, x0 + x + ((s % SS) + 0.5) / SS, y0 + y + (Math.floor(s / SS) + 0.5) / SS);
        sum += sample(((u - left) / place.width) * art.width, ((v - top) / tall) * art.height);
      }
      coverage[y * w + x] = sum / (SS * SS);
      const i = ((y0 + y) * image.width + x0 + x) * 3;
      light[y * w + x] = (LINEAR[image.data[i]] + LINEAR[image.data[i + 1]] + LINEAR[image.data[i + 2]]) / 3;
    }
  }
  coverage = blur(coverage, w, h, 0.45 * unit);
  const soft = blur(light, w, h, 9 * unit);
  const bump = blur(coverage, w, h, 0.8 * unit);
  const under = [...soft.filter((_, i) => coverage[i] > 0.3)].sort((a, b) => a - b);
  const reference = under[Math.floor(under.length * 0.85)] || 1;
  const random = noise(w * 31 + h);
  const grain = blur(Float32Array.from({ length: w * h }, () => (random() + random() + random() - 1.5) * 2), w, h, 0.7);

  // Oq bo'yoq biroz iliq emas, sovuqroq: ko'k yuza yonida toza oq ko'rinadi.
  const paint = [0.8, 0.788, 0.76];
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const at = y * w + x;
      const m = coverage[at] * 0.96;
      const gx = bump[y * w + Math.min(w - 1, x + 1)] - bump[y * w + Math.max(0, x - 1)];
      const gy = bump[Math.min(h - 1, y + 1) * w + x] - bump[Math.max(0, y - 1) * w + x];
      const edge = 1 + 0.34 * (gx + gy);
      if (m < 0.004 && Math.abs(edge - 1) < 0.004) continue;
      const texture = (light[at] / (soft[at] + 1e-4)) ** 0.8;
      const shade = (soft[at] / reference) ** 0.75;
      const i = ((y0 + y) * image.width + x0 + x) * 3;
      for (let c = 0; c < 3; c += 1) {
        const value = (LINEAR[image.data[i + c]] * (1 - m) + paint[c] * texture * shade * m) * edge * (1 + 0.022 * grain[at] * m);
        data[i + c] = Math.round(Math.min(1, Math.max(0, value)) ** (1 / 2.2) * 255);
      }
    }
  }
  return { data, width: image.width, height: image.height };
}
