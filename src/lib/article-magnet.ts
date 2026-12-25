import { resolveBlogCtaTarget } from '@/lib/blog-cta';
import { articleTopic } from '@/lib/service-topics';

/** Maqola ichida qaysi chek-list turishi: nom va patentga `patent`, qadoqqa `print`, boshqa mavzuda hech qaysi. */
export function articleMagnet(post: { slug: string; title?: string; relatedService?: string }): 'patent' | 'print' | null {
  if (['patent', 'naming'].includes(resolveBlogCtaTarget({ slug: post.slug, title: post.title }).cluster)) return 'patent';
  // Mavzu so'zdan emas, xizmatdan olinadi: "biznes upakovka" maqolasida "upakovka" so'zi bor, lekin u bosma haqida emas.
  return articleTopic(post.slug, post.relatedService) === 'packaging' ? 'print' : null;
}
