import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getDictionary, type Locale } from '@/lib/dictionaries';

// Sahifa cookie orqali himoyalangan (page.tsx) — keshlanmasin.
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const { productBook } = await getDictionary(lang);
  return {
    title: productBook.title,
    description: productBook.description,
    robots: { index: false, follow: false, nocache: true },
  };
}

export default function ProductBookLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
