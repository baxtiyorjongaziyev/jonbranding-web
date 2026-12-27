/**
 * Maqola ichiga magnet qo'yish uchun matnni bo'lim sarlavhasi oldidan ikkiga bo'ladi.
 * O'rtaga eng yaqin h2 tanlanadi. Mos h2 bo'lmasa yoki u maqolaning birinchi choragida bo'lsa, h3 ham hisobga olinadi.
 * Birinchi sarlavha oldidan bo'linmaydi (magnet kirish qismidan oldin chiqib qolmasin).
 * Bo'linadigan joy topilmasa, ikkinchi qism bo'sh qaytadi va magnet matn oxirida turadi.
 */
type Heading = { at: number; level: 2 | 3; afterHeading: boolean };

function pickNearestToMiddle(headings: Heading[], total: number): number | null {
  const nearest = (points: Heading[]) =>
    points.slice(1).reduce<number | null>(
      (best, { at }) => (best === null || Math.abs(at - total / 2) < Math.abs(best - total / 2) ? at : best),
      null,
    );
  const section = nearest(headings.filter(({ level }) => level === 2));
  if (section !== null && section >= total / 4) return section;
  // Sarlavhaning o'zi matnidan ajralib qolmasin: h2 ortidan darrov kelgan h3 olinmaydi.
  return nearest(headings.filter(({ afterHeading }) => !afterHeading)) ?? section;
}

const LEVELS: Record<string, 2 | 3> = { h2: 2, h3: 3 };

export function splitBlocksAtHeading<T extends { style?: string }>(blocks: T[]): [T[], T[]] {
  const headings = blocks.flatMap((block, at): Heading[] => {
    const level = LEVELS[block.style ?? ''];
    return level ? [{ at, level, afterHeading: Boolean(LEVELS[blocks[at - 1]?.style ?? '']) }] : [];
  });
  const at = pickNearestToMiddle(headings, blocks.length);
  return at === null ? [blocks, []] : [blocks.slice(0, at), blocks.slice(at)];
}

export function splitHtmlAtHeading(html: string): [string, string] {
  const headings = [...html.matchAll(/<h([23])[\s>]/gi)].map((match): Heading => ({
    at: match.index,
    level: match[1] === '2' ? 2 : 3,
    afterHeading: /<\/h[23]>\s*$/i.test(html.slice(0, match.index)),
  }));
  const at = pickNearestToMiddle(headings, html.length);
  return at === null ? [html, ''] : [html.slice(0, at), html.slice(at)];
}
