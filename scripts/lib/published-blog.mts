import { parseMarkdownFile, sanitizeText } from '../../src/lib/blog-posts.ts';
import { markdownToPortableText } from '../../src/lib/blog-autopilot/portable-text.ts';
import bundle from '../../src/lib/blog-markdown-content.json' with { type: 'json' };

type Snapshot = {
  posts: { _id: string; language?: string; slug?: string }[];
  covers: { slug: string; asset: string }[];
  images: { _id: string; url: string }[];
};

const locales = ['uz', 'ru', 'en', 'zh'] as const;
const source: Record<string, Record<string, string>> = bundle;

// The approved source is the same bundled Markdown served on Cloudflare.
// An existing Studio ID or language + slug pair always wins, including drafts.
export const publishedArticles = locales.flatMap(language =>
  Object.entries(source[language]).map(([slug, markdown]) => {
    const { data, content } = parseMarkdownFile(markdown.replaceAll('\r\n', '\n'));
    const image = sanitizeText(data.image).split('?')[0];
    const date = sanitizeText(data.date).slice(0, 10);
    return {
      _id: 'md-' + language + '-' + slug, language, slug, content, image, date,
      title: sanitizeText(data.title), description: sanitizeText(data.description),
      author: sanitizeText(data.author),
    };
  }),
);

export const imageUrls = [...new Set(publishedArticles.map(row => row.image)
  .filter(image => image.startsWith('https://cdn.sanity.io/images/')))];

function reference(id: string) {
  return { _type: 'image', asset: { _type: 'reference', _ref: id } };
}

export function missingPosts(snapshot: Snapshot, articles = publishedArticles) {
  const ids = new Set(snapshot.posts.map(row => row._id.replace(/^drafts\./, '')));
  const pairs = new Set(snapshot.posts.map(row => (row.language ?? 'uz') + ':' + row.slug));
  const images = new Map(snapshot.images.map(row => [row.url, row._id]));
  const covers = new Map(snapshot.covers.map(row => [row.slug, row.asset]));
  return articles.flatMap(row => {
    const { _id, language, slug, date, title, author, description } = row;
    if (ids.has(_id) || pairs.has(language + ':' + slug)) return [];
    const content = markdownToPortableText(row.content);
    const cover = covers.get(slug);
    const image = images.get(row.image);
    if (!title || !author || !description || !content.length || !/^\d{4}-\d\d-\d\d$/.test(date)) {
      throw Error('Incomplete article ' + _id);
    }
    if (!cover && row.image.startsWith('https://cdn.sanity.io/images/') && !image) {
      throw Error('Missing published image for ' + _id);
    }
    return [{
      _type: 'post' as const, _id, language, slug: { _type: 'slug', current: slug },
      title, author, description, content, originalDate: date, publishedAt: date + 'T00:00:00.000Z',
      ...(image ? { image: reference(image) } : {}),
      ...(cover ? { coverImage: reference(cover) } : {}),
    }];
  });
}
