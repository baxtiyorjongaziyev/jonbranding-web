import type { FC } from 'react';
import Link from 'next/link';
import { PortableText, type PortableTextComponents } from '@portabletext/react';
import { parseInlineLinks, RAW_HTML, vimeoPlayerUrl } from '@/lib/blog-inline';

type Block = {
  _type?: string;
  children?: Array<{ text?: string; marks?: string[] }>;
  markDefs?: Array<{ _key: string; _type: string; href?: string }> | null;
};

const blockText = (block: Block) => (block.children ?? []).map((child) => child.text ?? '').join('');

/** Faqat bitta Vimeo havolasidan iborat xatboshi — video joyi. */
function blockVideo(block: Block): { src: string; title: string } | null {
  const filled = (block.children ?? []).filter((child) => child.text?.trim());
  if (filled.length !== 1) return null;
  const def = block.markDefs?.find((mark) => filled[0].marks?.includes(mark._key));
  const src = vimeoPlayerUrl(def?.href);
  return src ? { src, title: filled[0].text!.trim() } : null;
}

const components: PortableTextComponents = {
  block: {
    normal: ({ children, value }) => {
      const video = blockVideo(value as Block);
      return video ? <ArticleVideo {...video} /> : <p>{children}</p>;
    },
  },
};

export const ArticleVideo: FC<{ src: string; title: string }> = ({ src, title }) => (
  <div className="relative my-8 aspect-video w-full overflow-hidden rounded-2xl bg-[#0A0B0E]">
    <iframe
      src={src}
      title={title}
      className="absolute inset-0 h-full w-full"
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      allow="autoplay; fullscreen; picture-in-picture"
      allowFullScreen
    />
  </div>
);

/** Sanity matni. Oddiy matnga tushib qolgan HTML bloklar o'quvchiga ko'rsatilmaydi. */
export const ArticleBody: FC<{ value: Block[] }> = ({ value }) => (
  <PortableText
    value={value.filter((block) => block._type !== 'block' || !RAW_HTML.test(blockText(block))) as never}
    components={components}
  />
);

/** Oddiy matn maydoni (FAQ javobi) ichidagi [havola](/yo'l) — bosiladigan havola. */
export const InlineText: FC<{ text: string }> = ({ text }) => (
  <>
    {parseInlineLinks(text).map((part, index) =>
      typeof part === 'string' ? (
        part
      ) : part.href.startsWith('/') ? (
        <Link key={index} href={part.href} className="text-[#2554FF] underline underline-offset-4">
          {part.text}
        </Link>
      ) : (
        <a key={index} href={part.href} target="_blank" rel="noopener noreferrer" className="text-[#2554FF] underline underline-offset-4">
          {part.text}
        </a>
      ),
    )}
  </>
);
