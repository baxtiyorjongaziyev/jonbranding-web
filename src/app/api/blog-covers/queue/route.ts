import { NextResponse } from 'next/server';
import { client } from '@/sanity/lib/client';
import { logger } from '@/lib/logger';
import markdownIndex from '@/lib/blog-markdown-index.json';
import { SITE_URL } from '@/lib/seo';
import { coverQueue } from '@/lib/blog-autopilot/drive-covers';

// Rassom agenti uchun navbat (docs/BLOG-AVTOMAT.md → "Drive'dan muqova"): Drive'dan muqova
// olmagan e'lon qilingan maqolalar, har biriga fayl nomi va chizish ko'rsatmasi.
// Ochiq: faqat saytda allaqachon ko'rinib turgan sarlavha va havolalar.
export const revalidate = 600;

export async function GET() {
  try {
    const items = await coverQueue(client.withConfig({ useCdn: false }), SITE_URL, 20, markdownIndex.uz);
    return NextResponse.json({
      instructions:
        'For each item: generate one photorealistic 16:9 image from "prompt" (no text, no people, no logo: leave the cobalt blue surface completely blank, the site prints the original logo on it) and save it to the shared Google Drive folder as "fileName" (JPEG or PNG). An item that was drawn before but is listed again had no usable blank blue surface: draw it again. The site picks it up automatically.',
      count: items.length,
      items,
    });
  } catch (error) {
    logger.error('[blog-covers/queue] failed', error);
    return NextResponse.json({ error: 'Navbatni o‘qib bo‘lmadi' }, { status: 502 });
  }
}
