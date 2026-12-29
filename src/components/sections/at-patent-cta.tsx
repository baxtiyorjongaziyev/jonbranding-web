'use client';
import type { FC } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

interface Props {
  lang?: string;
  dictionary?: { eyebrow: string; title: string; sub: string; button: string };
}

// Bosh sahifadan patent kalkulyatoriga to'g'ridan-to'g'ri kirish bloki.
const AtPatentCta: FC<Props> = ({ lang = 'uz', dictionary }) => {
  if (!dictionary) return null;
  const href = lang === 'uz' ? '/xizmatlar/patent-kalkulyatori' : `/${lang}/xizmatlar/patent-kalkulyatori`;
  return (
    <section className="home-patent">
      <h2>{dictionary.title}</h2>
      <p>{dictionary.sub}</p>
      <Link href={href} className="home-work-link">
        {dictionary.button} <ArrowUpRight aria-hidden="true" size={18} />
      </Link>
    </section>
  );
};

export default AtPatentCta;
