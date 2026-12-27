import { NextResponse } from 'next/server';
import { isWebsiteStorageConfigured, websiteStorage } from '@/lib/website-storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  let ok = false;
  if (isWebsiteStorageConfigured()) {
    try {
      const result = await websiteStorage('health.ping', []);
      ok = result.rows[0]?.ok === 1;
    } catch {
      // Keep all infrastructure and credential details private.
    }
  }
  return NextResponse.json({ ok }, {
    status: ok ? 200 : 503,
    headers: { 'Cache-Control': 'no-store' },
  });
}
