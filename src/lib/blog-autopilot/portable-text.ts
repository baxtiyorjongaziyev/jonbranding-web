// Markdown'ni Sanity Portable Text bloklariga aylantiradi (blog avtomati va markdown → Sanity ko'chirish):
// ## / ### / #### sarlavhalar, - va 1. ro'yxatlar (ichma-ich ham), > iqtibos, **qalin**, *kursiv*,
// [havola](/yo'l), qayta ishlatiladigan [!TIP]/[!EXAMPLE]/[!TAKEAWAY]/[!CHECKLIST]/[!WARNING] bloklari va jadvallar.
import { mapCalloutKind, type CalloutKind } from '@/lib/blog-callouts';

export type { CalloutKind };
export { mapCalloutKind };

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

export type PortableCalloutBlock = {
  _type: 'articleCallout';
  _key: string;
  kind: CalloutKind;
  title?: string;
  body?: string;
  items?: string[];
};

export type PortableTableRow = {
  _type: 'articleTableRow';
  _key: string;
  cells: string[];
};

export type PortableTableBlock = {
  _type: 'articleTable';
  _key: string;
  headers: string[];
  rows: PortableTableRow[];
};

export type PortableContentItem = PortableBlock | PortableCalloutBlock | PortableTableBlock;

const CALLOUT_TAG = /^\[!(TIP|EXAMPLE|TAKEAWAY|CHECKLIST|NOTE|IMPORTANT|WARNING|CAUTION)\](?:\s+(.+))?$/i;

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

/** script, style, button va iframe ichi bilan birga ketadi; boshqa teglarning faqat o'zi ketadi, matni qoladi. */
const HTML = /<(script|style|button|iframe)\b[^>]*>[\s\S]*?<\/\1\b[^>]*>|<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/gi;

/** O'zgarish qolmaguncha takrorlanadi: ichki teg o'chsa, atrofidagi bo'laklar yangi teg bo'lib yig'ilishi mumkin. */
function stripHtml(text: string): string {
  let current = text;
  let previous: string;
  do {
    previous = current;
    current = current.replace(HTML, '');
  } while (current !== previous);
  return current;
}

/**
 * Portable Text HTML'ni bilmaydi: teg oddiy matnga tushsa, sahifada kod bo'lib ko'rinadi.
 * Shuning uchun HTML va `kod` tirnoqlari o'tkazilmaydi; [!TIP] kabi bloklar esa strukturali callout'ga aylanadi.
 */
function dropUnsupported(markdown: string): string {
  return stripHtml(markdown).replace(/`([^`\n]+)`/g, '$1');
}

function buildCallout(lines: string[]): PortableCalloutBlock | null {
  const first = lines[0]?.trim() ?? '';
  const match = first.match(CALLOUT_TAG);
  if (!match) return null;

  const kind = mapCalloutKind(match[1]);
  const title = match[2]?.trim() || undefined;
  const bodyLines: string[] = [];
  const items: string[] = [];

  for (const line of lines.slice(1)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const itemMatch = trimmed.match(/^(?:[-*]|\d+[.)])\s+(?:\[[ xX]\]\s+)?(.+)$/);
    if (itemMatch) {
      items.push(itemMatch[1].trim());
    } else {
      bodyLines.push(trimmed);
    }
  }

  return {
    _type: 'articleCallout',
    _key: key(),
    kind,
    ...(title ? { title } : {}),
    ...(bodyLines.length ? { body: bodyLines.join(' ') } : {}),
    ...(items.length ? { items } : {}),
  };
}

export function markdownToPortableText(markdown: string): PortableContentItem[] {
  const blocks: PortableContentItem[] = [];
  const paragraph: string[] = [];
  const quote: string[] = [];
  let table: string[][] = [];
  const flush = () => {
    if (paragraph.length) {
      blocks.push({ _type: 'block', _key: key(), style: 'normal', ...inline(paragraph.join(' ')) });
      paragraph.length = 0;
    }
    if (quote.length) {
      const callout = buildCallout(quote);
      if (callout) {
        if (callout.body || callout.items?.length) blocks.push(callout);
      } else {
        blocks.push({ _type: 'block', _key: key(), style: 'blockquote', ...inline(quote.join(' ')) });
      }
      quote.length = 0;
    }
    if (table.length) {
      const [header, ...rows] = table;
      if (rows.length) {
        blocks.push({
          _type: 'articleTable',
          _key: key(),
          headers: header,
          rows: rows.map((row) => ({
            _type: 'articleTableRow',
            _key: key(),
            cells: header.map((_, i) => row[i] ?? ''),
          })),
        });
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
