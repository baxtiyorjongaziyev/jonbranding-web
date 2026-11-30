// Gemini qaytargan Markdown'ni Sanity Portable Text bloklariga aylantiradi:
// ## / ### sarlavhalar, - va 1. ro'yxatlar, **qalin** va [havola](/yo'l).
let keyCounter = 0;
const key = () => `k${(keyCounter += 1).toString(36)}${Math.random().toString(36).slice(2, 7)}`;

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
  const pattern = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) children.push({ _type: 'span', _key: key(), text: text.slice(last, index), marks: [] });
    if (match[1]) {
      children.push({ _type: 'span', _key: key(), text: match[1], marks: ['strong'] });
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

export function markdownToPortableText(markdown: string): PortableBlock[] {
  const blocks: PortableBlock[] = [];
  const paragraph: string[] = [];
  const flush = () => {
    if (!paragraph.length) return;
    blocks.push({ _type: 'block', _key: key(), style: 'normal', ...inline(paragraph.join(' ')) });
    paragraph.length = 0;
  };

  for (const raw of markdown.replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const heading = line.match(/^(#{2,4})\s+(.*)$/);
    const bullet = line.match(/^[-*]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    if (heading) {
      flush();
      blocks.push({ _type: 'block', _key: key(), style: heading[1].length === 2 ? 'h2' : 'h3', ...inline(heading[2]) });
    } else if (bullet || numbered) {
      flush();
      blocks.push({
        _type: 'block',
        _key: key(),
        style: 'normal',
        listItem: bullet ? 'bullet' : 'number',
        level: 1,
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
