import { resolveBlogCtaTarget } from '@/lib/blog-cta';
import { articleTopic } from '@/lib/service-topics';

/** Brending bo'yicha maqolalar, lekin biznes egasiga emas, shu kasbni o'rganmoqchi bo'lganlarga yozilgan. */
const NOT_FOR_CLIENTS = new Set(['brending-mutaxassisi-bolish-yoli']);

/**
 * Maqola ichida qaysi magnet turishi: nom va patentga `patent`, qadoqqa `print` chek-listi,
 * brending, logotip, firma uslubi va brendbukka `diagnostics`, boshqa mavzuda hech qaysi.
 */
export function articleMagnet(post: { slug: string; title?: string; relatedService?: string }): 'patent' | 'print' | 'diagnostics' | null {
  if (['patent', 'naming'].includes(resolveBlogCtaTarget({ slug: post.slug, title: post.title }).cluster)) return 'patent';
  // Mavzu so'zdan emas, xizmatdan olinadi: "biznes upakovka" maqolasida "upakovka" so'zi bor, lekin u bosma haqida emas.
  switch (articleTopic(post.slug, post.relatedService)) {
    case 'naming':
      return 'patent';
    case 'packaging':
      return 'print';
    case 'strategy':
    case 'logo':
    case 'identity':
    case 'brandbook':
      return NOT_FOR_CLIENTS.has(post.slug) ? null : 'diagnostics';
    default:
      return null;
  }
}
