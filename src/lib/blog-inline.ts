// Blog matnidagi mayda markdown va video havolalari: ekranda xom ko'rinmasligi uchun bitta joy.

export type InlinePart = string | { text: string; href: string };

const LINK = /\[([^[\]]+)\]\(([^)\s]+)\)/g;
const SAFE_HREF = /^(?:\/(?!\/)|https?:\/\/)/i;

const stripMarks = (text: string) => text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');

/** FAQ javobi kabi oddiy matn maydonidagi [havola](/yo'l)ni bo'laklarga ajratadi. */
export function parseInlineLinks(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const index = match.index ?? 0;
    if (index > last) parts.push(stripMarks(text.slice(last, index)));
    const label = stripMarks(match[1]);
    parts.push(SAFE_HREF.test(match[2]) ? { text: label, href: match[2] } : label);
    last = index + match[0].length;
  }
  if (last < text.length) parts.push(stripMarks(text.slice(last)));
  return parts;
}

/** JSON-LD va meta uchun: markdown belgilarisiz toza matn. */
export const plainInline = (text: string): string =>
  parseInlineLinks(text).map((part) => (typeof part === 'string' ? part : part.text)).join('');

/** Matnda yolg'iz turgan Vimeo havolasi pleyerga aylanadi. Boshqa manzil — null. */
export function vimeoPlayerUrl(href: string | null | undefined): string | null {
  const match = (href ?? '').match(/^https:\/\/player\.vimeo\.com\/video\/(\d+)(?:\?(?:[^#]*&)?h=([0-9a-f]+)(?:&[^#]*)?)?$/i);
  if (!match) return null;
  return `https://player.vimeo.com/video/${match[1]}?${match[2] ? `h=${match[2]}&` : ''}title=0&byline=0&portrait=0&dnt=1`;
}

/** Matn o'rniga tushib qolgan HTML: Portable Text uni ekranga kod qilib chiqaradi. */
export const RAW_HTML = /<\/?(?:script|style|iframe|div|button|span|p|a|img|br|table|section|form|input|video)\b[^>]*>/i;
