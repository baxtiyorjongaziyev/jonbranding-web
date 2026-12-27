import { describe, expect, it } from 'vitest';
import { findLogoPlace, homography, printLogo, type LogoMask, type Point, type Quad, type Raster } from './cover-logo';

const [WIDTH, HEIGHT] = [960, 540];
const BLUE: [number, number, number] = [32, 72, 168];

/** Oq stol ustidagi ko'k to'rtburchak(lar); `shade` — nuqta yorug'ligi. */
function scene(quads: Quad[], shade: (x: number, y: number) => number = () => 1): Raster {
  const data = new Uint8ClampedArray(WIDTH * HEIGHT * 3).fill(232);
  const inside = (q: Quad, x: number, y: number) =>
    q.every((p, i) => {
      const n = q[(i + 1) % 4];
      return (n[0] - p[0]) * (y - p[1]) - (n[1] - p[1]) * (x - p[0]) >= 0;
    });
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      if (!quads.some((q) => inside(q, x, y))) continue;
      BLUE.forEach((value, c) => {
        data[(y * WIDTH + x) * 3 + c] = value * shade(x, y);
      });
    }
  }
  return { data, width: WIDTH, height: HEIGHT };
}

const logo: LogoMask = { data: new Float32Array(700 * 100).fill(1), width: 700, height: 100 };
const place = (image: Raster) => findLogoPlace(image, logo.width / logo.height);
const box = (x: number, y: number, w: number, h: number): Quad => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** Yengil perspektivadagi daftar muqovasi. */
const NOTEBOOK: Quad = [[340, 130], [620, 150], [650, 450], [310, 420]];

describe('blog cover logo', () => {
  it('finds the corners of a blank blue surface in perspective', () => {
    const found = place(scene([NOTEBOOK]))!;
    NOTEBOOK.forEach((corner, i) => {
      expect(Math.hypot(found.quad[i][0] - corner[0], found.quad[i][1] - corner[1])).toBeLessThan(6);
    });
    expect(found.cx).toBeCloseTo(0.5);
    expect(found.cy).toBeCloseTo(0.5);
    expect(found.aspect).toBeGreaterThan(0.7);
    expect(found.aspect).toBeLessThan(1.3);
  });

  it('prints a light logo inside the surface and leaves the rest of the photo untouched', () => {
    const image = scene([NOTEBOOK]);
    const before = image.data.slice();
    const found = place(image)!;
    const printed = printLogo(image, logo, found);
    expect(image.data).toEqual(before); // asl rasm o'zgarmaydi
    const at = (raster: Raster, [x, y]: Point) => raster.data[(Math.round(y) * WIDTH + Math.round(x)) * 3];
    const m = homography(found.quad);
    const spot = (u: number, v: number): Point => {
      const w = m[6] * u + m[7] * v + 1;
      return [(m[0] * u + m[1] * v + m[2]) / w, (m[3] * u + m[4] * v + m[5]) / w];
    };
    expect(at(printed, spot(0.5, 0.5))).toBeGreaterThan(200);
    expect(at(printed, spot(0.5, 0.2))).toBe(BLUE[0]);
    expect(at(printed, [100, 100])).toBe(232);
    expect(printLogo(image, logo, found).data).toEqual(printed.data); // bir xil rasm — bir xil natija
  });

  it('keeps the shadow of the surface on the logo', () => {
    const image = scene([box(300, 120, 360, 280)], (x) => 1.1 - ((x - 300) / 360) * 0.5);
    const found = place(image)!;
    const { data } = printLogo(image, logo, found);
    const row = Math.round((found.quad[0][1] + found.quad[3][1]) / 2) * WIDTH;
    expect(data[(row + 390) * 3]).toBeGreaterThan(data[(row + 570) * 3] + 20);
  });

  it('rejects a hard shadow across the centre instead of moving the logo off-centre', () => {
    expect(place(scene([box(300, 120, 360, 280)], (x) => (x < 480 ? 1 : 0.6)))).toBeNull();
    // Yuza mayda bo'laklarga bo'lingan: logoga tekis joy qolmaydi.
    expect(place(scene([box(300, 120, 360, 280)], (x) => (Math.floor(x / 45) % 2 ? 1 : 0.55)))).toBeNull();
  });

  it('shrinks the centred logo when a larger logo would cross an edge shadow', () => {
    const found = place(scene([box(300, 120, 360, 280)], (x) => x < 390 ? 0.6 : 1))!;
    expect(found).not.toBeNull();
    expect(found.cx).toBe(0.5);
    expect(found.cy).toBe(0.5);
    expect(found.width).toBeLessThan(0.62);
  });

  it('keeps the centre when daylight shifts the blue hue below 203 degrees', () => {
    const image = scene([box(300, 120, 360, 280)]);
    for (let i = 0; i < image.data.length; i += 3) {
      if (image.data[i] !== BLUE[0]) continue;
      const colour = i % 9 ? [30, 110, 150] : [30, 120, 155];
      colour.forEach((value, c) => { image.data[i + c] = value; });
    }
    const found = place(image)!;
    expect(found).not.toBeNull();
    expect(found.cx).toBe(0.5);
    expect(found.cy).toBe(0.5);
  });

  it('refuses a surface whose perspective would flatten the logo', () => {
    // 2026-12-26 da saytga chiqqan furgon: L shaklidagi plyonkadan topilgan burchaklar (1344x768 → 960x540).
    expect(place(scene([[[466, 143], [827, 139], [827, 363], [208, 354]]]))).toBeNull();
  });

  it('refuses photos where the logo would look wrong', () => {
    expect(place(scene([])), "ko'k yuza yo'q").toBeNull();
    expect(place(scene([box(450, 200, 60, 80)])), 'juda kichik').toBeNull();
    expect(place(scene([box(200, 240, 560, 90)])), 'rulon yoki tasma').toBeNull();
    // Ustiga boshqa buyum qo'yilgan: ko'rinib turgan qism to'rtburchak emas.
    expect(place(scene([box(300, 120, 360, 110), box(300, 229, 110, 200)])), "to'silgan").toBeNull();
  });
});
