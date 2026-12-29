import { NextRequest, NextResponse } from 'next/server';
import {
  syncTelegramTestimonials, syncAndProcessMedia
} from '@/lib/telegram-testimonials';
import { fetchTestimonials } from '@/lib/data/testimonials';
import { locales } from '@/lib/i18n/locale';
import { isAuthorizedCronRequest } from '@/lib/cron-auth';

export async function GET(req: NextRequest) {
  const lang = req.nextUrl.searchParams.get('lang');
  const locale = locales.find((key) => key === lang) ?? 'uz';
  // Only expose reviewed content. Use the same media sources as the rendered pages.
  return NextResponse.json({ testimonials: await fetchTestimonials(locale) });
}

export async function POST(req: NextRequest) {
  if (!isAuthorizedCronRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const mode = req.nextUrl.searchParams.get('mode') || 'sync';

  if (mode === 'process-media') {
    const result = await syncAndProcessMedia();
    return NextResponse.json({ success: true, ...result });
  }

  const result = await syncTelegramTestimonials();
  return NextResponse.json({ success: true, ...result });
}
