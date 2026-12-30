import fs from 'node:fs';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';
import { Marked } from 'marked';
import type { BlogPost } from '@/lib/types';
import type { Locale } from '@/lib/i18n/locale';
import { calloutLabel, mapCalloutKind, type CalloutKind } from './blog-callouts';
import { vimeoPlayerUrl } from './blog-inline';
import bundledMarkdownIndex from './blog-markdown-index.json';
import bundledMarkdownContent from './blog-markdown-content.json';

const postsDirectory = path.join(process.cwd(), 'src/posts');
const postsRoot = path.resolve(postsDirectory);

function resolveLangDirectory(lang: string): string | null {
  switch (lang) {
    case 'uz':
      return path.resolve(postsRoot, 'uz');
    case 'ru':
      return path.resolve(postsRoot, 'ru');
    case 'en':
      return path.resolve(postsRoot, 'en');
    case 'zh':
      return path.resolve(postsRoot, 'zh');
    default:
      return null;
  }
}
type BundledMarkdownSummary = {
  slug: string;
  title: string;
  date: string;
  author: string;
  description: string;
  image: string;
  imageHint: string;
  source: 'markdown';
};
const fallbackMarkdownIndex = bundledMarkdownIndex as Record<string, BundledMarkdownSummary[]>;
const CALLOUT_BOX_CLASSES: Record<CalloutKind, string> = {
  tip: 'border-slate-200 bg-slate-50/70 text-[#0A0B0E]',
  example: 'border-slate-200 bg-white text-[#0A0B0E]',
  takeaway: 'border-[#2554FF]/25 bg-[#2554FF]/[0.04] text-[#0A0B0E]',
  checklist: 'border-slate-200 bg-slate-50/70 text-[#0A0B0E]',
  warning: 'border-amber-200 bg-amber-50/60 text-amber-950',
};

const CALLOUT_MARKER = /^\s*<p>\s*\[!(TIP|EXAMPLE|TAKEAWAY|CHECKLIST|NOTE|IMPORTANT|WARNING|CAUTION)\](?:[ \t]+([^<\n]+))?(?:<br\s*\/?>|\n)?([\s\S]*)$/i;

function createMarkdownParser(lang: Locale): Marked {
  const parser = new Marked({ async: true });
  parser.use({
    renderer: {
      // Repository markdown is trusted, but raw embedded HTML is unnecessary and
      // would create a stored-XSS sink when rendered.
      html() {
        return '';
      },
      // Yolg'iz turgan Vimeo havolasi — video joyi (article-body.tsx bilan bir xil qoida).
      paragraph({ tokens }) {
        const link = tokens.length === 1 && tokens[0].type === 'link' ? tokens[0] : null;
        const src = vimeoPlayerUrl(link?.href);
        if (!src) return `<p>${this.parser.parseInline(tokens)}</p>\n`;
        const title = this.parser.parseInline(link!.tokens ?? [], this.parser.textRenderer).replace(/"/g, '&quot;');
        return `<div class="relative my-8 aspect-video w-full overflow-hidden rounded-2xl bg-[#0A0B0E]"><iframe src="${src.replace(/&/g, '&amp;')}" title="${title}" class="absolute inset-0 h-full w-full" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>\n`;
      },
      blockquote({ tokens }) {
        const inner = this.parser.parse(tokens);
        const match = inner.match(CALLOUT_MARKER);
        if (!match) return `<blockquote>${inner}</blockquote>\n`;
        const kind = mapCalloutKind(match[1]);
        const heading = (match[2]?.trim() || calloutLabel(kind, lang))
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
        const rest = match[3].replace(/^\s*<\/p>\s*/, '');
        const bodyHtml = rest.startsWith('<') || !rest.trim() ? rest : `<p>${rest}`;
        return `<aside aria-label="${heading}" class="not-prose my-8 rounded-2xl border p-5 sm:p-6 ${CALLOUT_BOX_CLASSES[kind]}"><p class="text-sm font-semibold tracking-tight">${heading}</p><div class="mt-2.5 space-y-2 text-[15px] leading-relaxed text-slate-700 [&_a]:text-[#2554FF] [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5">${bodyHtml}</div></aside>\n`;
      },
      table(token) {
        const headerCells = token.header
          .map((cell) => `<th scope="col" class="px-4 py-3 font-semibold text-[#0A0B0E] sm:px-5">${this.parser.parseInline(cell.tokens)}</th>`)
          .join('');
        const bodyRows = token.rows
          .map(
            (row) =>
              `<tr class="align-top">${row
                .map(
                  (cell, idx) =>
                    `<td class="px-4 py-3 ${idx === 0 ? 'font-medium text-[#0A0B0E]' : 'text-slate-700'} sm:px-5">${this.parser.parseInline(cell.tokens)}</td>`,
                )
                .join('')}</tr>`,
          )
          .join('');
        return `<div class="not-prose my-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white"><table class="w-full min-w-[420px] border-collapse text-left text-sm sm:text-[15px]"><thead><tr class="border-b border-slate-200 bg-slate-50/80">${headerCells}</tr></thead><tbody class="divide-y divide-slate-200">${bodyRows}</tbody></table></div>\n`;
      },
    },
  });
  return parser;
}

export async function renderBlogMarkdown(content: string, lang: Locale = 'uz'): Promise<string> {
  const parser = markdownParsers[lang] ?? markdownParsers.uz;
  return parser.parse(content);
}

const markdownParsers: Record<Locale, Marked> = {
  uz: createMarkdownParser('uz'),
  ru: createMarkdownParser('ru'),
  en: createMarkdownParser('en'),
  zh: createMarkdownParser('zh'),
};

export function sanitizeText(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value !== 'string') return '';
  // Frontmatter is displayed as plain text. Removing each angle bracket
  // independently prevents nested input from reconstructing a tag.
  return value.replace(/[<>]/g, '').trim();
}

function sanitizeUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  if (/^https?:\/\//i.test(value) || value.startsWith('/')) return value;
  return '';
}

export function parseMarkdownFile(fileContents: string): {
  data: Record<string, unknown>;
  content: string;
} {
  if (!fileContents.startsWith('---')) {
    return { data: {}, content: fileContents };
  }

  const endIndex = fileContents.indexOf('\n---', 3);
  if (endIndex === -1) {
    return { data: {}, content: fileContents };
  }

  const frontmatter = fileContents.slice(3, endIndex);
  const parsed = loadYaml(frontmatter);
  const data =
    parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  const content = fileContents.slice(endIndex).replace(/^\n---\r?\n?/, '');

  return { data, content };
}

function processFiles(fileNames: string[], directory: string) {
  const safeDir = path.resolve(directory);
  return fileNames
    .map((fileName) => {
      if (path.basename(fileName) !== fileName || !fileName.endsWith('.md')) {
        return null;
      }
      const slug = fileName.replace(/\.md$/, '');
      const fullPath = path.resolve(safeDir, fileName);
      if (!fullPath.startsWith(`${safeDir}${path.sep}`)) {
        return null;
      }
      const fileContents = fs.readFileSync(fullPath, 'utf8');
      const { data } = parseMarkdownFile(fileContents);

      return {
        slug,
        title: sanitizeText(data.title),
        date: sanitizeText(data.date),
        author: sanitizeText(data.author),
        description: sanitizeText(data.description),
        image: sanitizeUrl(data.image),
        imageHint: sanitizeText(data.imageHint),
        source: 'markdown' as const,
      };
    })
    .filter((post): post is NonNullable<typeof post> =>
      Boolean(post && post.title && post.date),
    )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getSortedPostsData(lang = 'uz') {
  const langDirectory = resolveLangDirectory(lang);
  if (!langDirectory) return [];

  // Cloudflare Workers edge isolates do not expose local src/posts files via fs.
  if (!fs.existsSync(postsRoot)) {
    return fallbackMarkdownIndex[lang] ?? [];
  }

  try {
    const fileNames = fs
      .readdirSync(langDirectory)
      .filter((fileName) => fileName.endsWith('.md'));
    return processFiles(fileNames, langDirectory);
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') return [];
    throw error;
  }
}

export async function getPostData(
  lang: string,
  slug: string,
): Promise<BlogPost | null> {
  const langDirectory = resolveLangDirectory(lang);
  if (!langDirectory) return null;
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(slug) || slug.includes('..')) {
    return null;
  }

  let fileContents: string | undefined;
  let files: string[] | null = null;
  try {
    files = fs.readdirSync(langDirectory);
  } catch {
    // Cloudflare Workers'da fayl tizimi yo'q (ENOENT yoki "not implemented") —
    // build vaqtida yig'ilgan matndan o'qiymiz: scripts/build-blog-content.mjs.
  }

  if (files) {
    const matchedFile = files.find((file) => file === `${slug}.md`);
    if (!matchedFile) return null;
    const fullPath = path.resolve(langDirectory, matchedFile);
    if (!fullPath.startsWith(`${langDirectory}${path.sep}`)) return null;
    try {
      fileContents = fs.readFileSync(fullPath, 'utf8');
    } catch {
      // Ro'yxat bor, lekin fayl o'qilmadi — pastdagi yig'ilgan nusxaga o'tamiz.
    }
  }
  if (fileContents === undefined) {
    const bundled = (bundledMarkdownContent as Record<string, Record<string, string>>)[lang];
    fileContents = bundled && Object.prototype.hasOwnProperty.call(bundled, slug) ? bundled[slug] : undefined;
    if (fileContents === undefined) return null;
  }

  const { data, content } = parseMarkdownFile(fileContents);
  const htmlContent = await renderBlogMarkdown(content, (lang as Locale) || 'uz');

  return {
    slug,
    htmlContent,
    title: sanitizeText(data.title),
    date: sanitizeText(data.date),
    author: sanitizeText(data.author),
    description: sanitizeText(data.description),
    image: sanitizeUrl(data.image),
    imageHint: sanitizeText(data.imageHint),
  };
}

export function getAllPostSlugs(): Array<{ slug: string; lang: string }> {
  if (!fs.existsSync(postsDirectory)) {
    return Object.entries(fallbackMarkdownIndex).flatMap(([lang, posts]) =>
      posts.map((post) => ({ lang, slug: post.slug })),
    );
  }

  return fs
    .readdirSync(postsDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .flatMap((entry) => {
      const langDirectory = path.join(postsDirectory, entry.name);
      return fs
        .readdirSync(langDirectory)
        .filter((fileName) => fileName.endsWith('.md'))
        .map((fileName) => ({
          lang: entry.name,
          slug: fileName.replace(/\.md$/, ''),
        }));
    });
}
