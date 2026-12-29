import type { ImageLoaderProps } from 'next/image';
import cloudflareImageLoader from './image-loader';
import variants from './hero-images.json';
import approved from './hero-cdn-images.json';

const slides: Readonly<Record<string, Readonly<Record<number, string>>>> = { ...variants, ...approved };

// Only exact source IDs use these files. Edited slides immediately use the CDN.
export default function heroImageLoader(options: ImageLoaderProps) {
  if (options.src.startsWith('/images/cms/portfolio/savod/') && options.src.endsWith('.webp')) {
    return options.src;
  }
  return slides[options.src]?.[options.width] ?? cloudflareImageLoader(options);
}
