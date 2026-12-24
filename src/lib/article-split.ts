/**
 * Maqola ichiga magnet qo'yish uchun matnni bo'lim sarlavhasi oldidan ikkiga bo'ladi.
 * O'rtaga eng yaqin h2 tanlanadi; birinchi h2 oldidan bo'linmaydi (magnet kirish qismidan oldin chiqib qolmasin).
 * Bo'linadigan joy topilmasa, ikkinchi qism bo'sh qaytadi va magnet matn oxirida turadi.
 */
function pickNearestToMiddle(points: number[], total: number): number | null {
  const [, second, ...rest] = points;
  if (second === undefined) return null;
  return rest.reduce((best, point) => (Math.abs(point - total / 2) < Math.abs(best - total / 2) ? point : best), second);
}

export function splitBlocksAtHeading<T extends { style?: string }>(blocks: T[]): [T[], T[]] {
  const at = pickNearestToMiddle(blocks.flatMap((block, index) => (block.style === 'h2' ? [index] : [])), blocks.length);
  return at === null ? [blocks, []] : [blocks.slice(0, at), blocks.slice(at)];
}

export function splitHtmlAtHeading(html: string): [string, string] {
  const at = pickNearestToMiddle([...html.matchAll(/<h2[\s>]/gi)].map((match) => match.index), html.length);
  return at === null ? [html, ''] : [html.slice(0, at), html.slice(at)];
}
