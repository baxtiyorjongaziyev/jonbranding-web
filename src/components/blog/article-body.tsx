import type { FC } from 'react';
import Link from 'next/link';
import { PortableText, type PortableTextComponents } from '@portabletext/react';
import type { Locale } from '@/lib/i18n/locale';
import type { CalloutKind } from '@/lib/blog-callouts';
import { parseInlineLinks, RAW_HTML, vimeoPlayerUrl } from '@/lib/blog-inline';
import { ArticleCallout } from './article-callout';

type Block = {
  _type?: string;
  _key?: string;
  children?: Array<{ text?: string; marks?: string[] }>;
  markDefs?: Array<{ _key: string; _type: string; href?: string }> | null;
  kind?: CalloutKind;
  title?: string;
  body?: string;
  items?: string[];
  headers?: string[];
  rows?: Array<{ _key?: string; cells?: string[] }>;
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

function buildComponents(lang: Locale): PortableTextComponents {
  return {
    block: {
      normal: ({ children, value }) => {
        const video = blockVideo(value as Block);
        return video ? <ArticleVideo {...video} /> : <p>{children}</p>;
      },
    },
    types: {
      articleCallout: ({ value }) => {
        const callout = value as Block;
        return (
          <ArticleCallout
            kind={callout.kind ?? 'tip'}
            title={callout.title}
            body={callout.body}
            items={callout.items}
            lang={lang}
          />
        );
      },
      articleTable: ({ value }) => {
        const table = value as Block;
        const headers = table.headers ?? [];
        const rows = table.rows ?? [];
        if (!headers.length && !rows.length) return null;
        return (
          <div className="not-prose my-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[420px] border-collapse text-left text-sm sm:text-[15px]">
              {headers.length > 0 && (
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80">
                    {headers.map((header, idx) => (
                      <th
                        key={idx}
                        scope="col"
                        className="px-4 py-3 font-semibold text-[#0A0B0E] sm:px-5"
                      >
                        <InlineText text={header} />
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody className="divide-y divide-slate-200">
                {rows.map((row, rowIdx) => (
                  <tr key={row._key ?? rowIdx} className="align-top">
                    {(row.cells ?? []).map((cell, cellIdx) => (
                      <td
                        key={cellIdx}
                        className={
                          cellIdx === 0
                            ? 'px-4 py-3 font-medium text-[#0A0B0E] sm:px-5'
                            : 'px-4 py-3 text-slate-700 sm:px-5'
                        }
                      >
                        <InlineText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      },
    },
  };
}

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
export const ArticleBody: FC<{ value: Block[]; lang?: Locale }> = ({ value, lang = 'uz' }) => (
  <PortableText
    value={value.filter((block) => block._type !== 'block' || !RAW_HTML.test(blockText(block))) as never}
    components={buildComponents(lang)}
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
