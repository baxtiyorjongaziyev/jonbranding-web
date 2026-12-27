import type { ImageLoaderProps } from 'next/image';
import cloudflareImageLoader from './image-loader';
import variants from './hero-images.json';

const slides: Readonly<Record<string, Readonly<Record<number, string>>>> = variants;

// Only the carousel uses these centered crops. Full projects retain their original framing.
export default function heroImageLoader(options: ImageLoaderProps) {
  return slides[options.src]?.[options.width] ?? cloudflareImageLoader(options);
}
