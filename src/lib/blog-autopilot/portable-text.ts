// Markdown'ni Sanity Portable Text bloklariga aylantiradi (blog avtomati va markdown → Sanity ko'chirish):
// ## / ### / #### sarlavhalar, - va 1. ro'yxatlar (ichma-ich ham), > iqtibos, **qalin**, *kursiv*,
// [havola](/yo'l) va jadvallar (har qator — "Ustun: qiymat; ..." ro'yxat bandi).
const key = () => `k${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;

type Span = { _type: 'span'; _key: string; text: string; marks: string[] };
type MarkDef = { _type: 'link'; _key: string; href: string };
export type PortableBlock = {
  _type: 'block';
  _key: string;
  style: string;
  markDefs: MarkDef[];
  children: Span[];
  listItem?: 'bullet' | 'number';
  level?: number;
};

function inline(text: string): { children: Span[]; markDefs: MarkDef[] } {
  const children: Span[] = [];
  const markDefs: MarkDef[] = [];
  const pattern = /\*\*([^*]+)\*\*|\[([^[\]]+)\]\(([^)\s]+)\)|(?<![*\w])\*([^*\s][^*]*?)\*(?![*\w])/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) children.push({ _type: 'span', _key: key(), text: text.slice(last, index), marks: [] });
    if (match[1]) {
      children.push({ _type: 'span', _key: key(), text: match[1], marks: ['strong'] });
    } else if (match[4]) {
      children.push({ _type: 'span', _key: key(), text: match[4], marks: ['em'] });
    } else {
      const def: MarkDef = { _type: 'link', _key: key(), href: match[3] };
      markDefs.push(def);
      children.push({ _type: 'span', _key: key(), text: match[2], marks: [def._key] });
    }
    last = index + match[0].length;
  }
  if (last < text.length) children.push({ _type: 'span', _key: key(), text: text.slice(last), marks: [] });
  if (!children.length) children.push({ _type: 'span', _key: key(), text: '', marks: [] });
  return { children, markDefs };
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());

/** Ichi bilan birga olib tashlanadigan HTML elementlar; qolgan teglarning matni saqlanadi. */
const HTML_ELEMENT = /<(script|style|button|iframe)\b[^>]*>[\s\S]*?<\/\1\b[^>]*>/gi;
const HTML_TAG = /<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/gi;

/** O'zgarish qolmaguncha takrorlanadi: ichki teg o'chsa, atrofidagi bo'laklar yangi teg bo'lib yig'ilishi mumkin. */
function stripHtml(text: string): string {
  let current = text;
  let previous: string;
  do {
    previous = current;
    current = current.replace(HTML_ELEMENT, '').replace(HTML_TAG, '');
  } while (current !== previous);
  return current;
}

/**
 * Portable Text HTML'ni bilmaydi: teg oddiy matnga tushsa, sahifada kod bo'lib ko'rinadi.
 * Shuning uchun HTML, `kod` tirnoqlari va GitHub'ning [!TIP] belgisi o'tkazilmaydi.
 */
function dropUnsupported(markdown: string): string {
  return stripHtml(markdown)
    .replace(/^(\s*>\s*)\[!(?:TIP|NOTE|IMPORTANT|WARNING|CAUTION)\]\s*$\n?/gim, '')
    .replace(/`([^`\n]+)`/g, '$1');
}

export function markdownToPortableText(markdown: string): PortableBlock[] {
  const blocks: PortableBlock[] = [];
  const paragraph: string[] = [];
  const quote: string[] = [];
  let table: string[][] = [];
  const flush = () => {
    if (paragraph.length) {
      blocks.push({ _type: 'block', _key: key(), style: 'normal', ...inline(paragraph.join(' ')) });
      paragraph.length = 0;
    }
    if (quote.length) {
      blocks.push({ _type: 'block', _key: key(), style: 'blockquote', ...inline(quote.join(' ')) });
      quote.length = 0;
    }
    if (table.length) {
      // 1-qator — sarlavhalar; har keyingi qator bitta ro'yxat bandi bo'ladi.
      const [header, ...rows] = table;
      for (const row of rows) {
        const parts = row
          .map((cell, i) => (i === 0 || !header[i] ? cell : `${header[i]}: ${cell}`))
          .filter(Boolean);
        blocks.push({ _type: 'block', _key: key(), style: 'normal', listItem: 'bullet', level: 1, ...inline(parts.join('; ')) });
      }
      table = [];
    }
  };

  for (const raw of dropUnsupported(markdown.replace(/\r/g, '')).split('\n')) {
    const line = raw.trim();
    if (!line || (line.startsWith('<!--') && line.endsWith('-->')) || /^(-{3,}|\*{3,})$/.test(line)) {
      flush();
      continue;
    }
    if (line.startsWith('|')) {
      if (paragraph.length || quote.length) {
        const pending = table;
        table = [];
        flush();
        table = pending;
      }
      if (!/^\|?\s*:?-{2,}/.test(line)) table.push(cells(line));
      continue;
    }
    if (table.length) flush();
    if (line.startsWith('>')) {
      if (paragraph.length) flush();
      quote.push(line.replace(/^>\s?/, ''));
      continue;
    }
    if (quote.length) flush();
    const heading = line.match(/^(#{2,6})\s+(\S.*)$/);
    const bullet = line.match(/^[-*]\s+(\S.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(\S.*)$/);
    const level = /^\s{2,}/.test(raw) ? 2 : 1;
    if (heading) {
      flush();
      const style = heading[1].length === 2 ? 'h2' : heading[1].length === 3 ? 'h3' : 'h4';
      blocks.push({ _type: 'block', _key: key(), style, ...inline(heading[2]) });
    } else if (bullet || numbered) {
      flush();
      blocks.push({
        _type: 'block',
        _key: key(),
        style: 'normal',
        listItem: bullet ? 'bullet' : 'number',
        level,
        ...inline((bullet ?? numbered)![1]),
      });
    } else if (/^#\s/.test(line)) {
      // H1 sahifada sarlavha sifatida bor — matndagi H1 tashlab yuboriladi.
      flush();
    } else {
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}
