'use client';

import type { FC } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type ReportLabels = { label: string; spend: string; leads: string; costPerLead: string; byPlatform: string };

const BAR_HEIGHTS = [38, 52, 44, 63, 57, 72, 66, 88];
const PLATFORM_SHARES = [86, 64, 48, 34, 22];

/**
 * Hisobot ko'rinishining sxemasi. Ataylab raqamsiz: bu mijoz natijasi emas,
 * hisobotda nimalar bo'lishini ko'rsatadigan namuna.
 */
export const ReportVisual: FC<{ labels: ReportLabels; platforms: string[] }> = ({ labels, platforms }) => (
  <figure className="rounded-3xl bg-[#0A0B0E] p-5 text-white sm:p-7" aria-label={labels.label}>
    <figcaption className="flex items-center justify-between gap-3">
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">{labels.label}</span>
      <span className="flex gap-1.5" aria-hidden="true">
        <span className="h-2 w-2 rounded-full bg-white/20" />
        <span className="h-2 w-2 rounded-full bg-white/20" />
        <span className="h-2 w-2 rounded-full bg-[#2554FF]" />
      </span>
    </figcaption>

    <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
      {[labels.spend, labels.leads, labels.costPerLead].map((stat, index) => (
        <div key={stat} className="rounded-2xl bg-white/5 p-3 sm:p-4">
          <p className="text-[11px] leading-4 text-slate-400 sm:text-xs">{stat}</p>
          <span className={cn('mt-3 block h-2.5 rounded-full', index === 2 ? 'w-1/2 bg-[#2554FF]' : 'w-3/4 bg-white/25')} aria-hidden="true" />
          <span className="mt-2 block h-1.5 w-1/3 rounded-full bg-white/10" aria-hidden="true" />
        </div>
      ))}
    </div>

    <div className="mt-3 flex h-36 items-end gap-2 rounded-2xl bg-white/5 p-4 sm:h-44" aria-hidden="true">
      {BAR_HEIGHTS.map((height, index) => (
        <motion.span
          key={index}
          className={cn('flex-1 origin-bottom rounded-t-md', index >= BAR_HEIGHTS.length - 2 ? 'bg-[#2554FF]' : 'bg-white/20')}
          style={{ height: `${height}%` }}
          initial={{ scaleY: 0, opacity: 0 }}
          whileInView={{ scaleY: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: index * 0.06, ease: 'easeOut' }}
        />
      ))}
    </div>

    <div className="mt-3 rounded-2xl bg-white/5 p-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">{labels.byPlatform}</p>
      <ul className="mt-3 space-y-2.5">
        {platforms.map((name, index) => (
          <li key={name} className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-3 text-xs text-slate-200">
            <span className="truncate">{name}</span>
            <span className="h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
              <motion.span
                className="block h-full origin-left rounded-full bg-[#2554FF]"
                style={{ width: `${PLATFORM_SHARES[index % PLATFORM_SHARES.length]}%` }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 + index * 0.08, ease: 'easeOut' }}
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  </figure>
);

const COLS = 14;
const ROWS = 5;
const isTarget = (index: number) => (index * 7 + 3) % 11 === 0 || (index * 5 + 1) % 17 === 0;

/** "Hammaga" va "kerakli odamga" farqini ko'rsatadigan nuqtalar to'ri. */
export const AudienceDots: FC<{ targeted?: boolean }> = ({ targeted = false }) => (
  <svg viewBox={`0 0 ${COLS * 20} ${ROWS * 20}`} className="w-full" aria-hidden="true">
    {Array.from({ length: COLS * ROWS }, (_, index) => {
      const cx = (index % COLS) * 20 + 10;
      const cy = Math.floor(index / COLS) * 20 + 10;
      const hit = targeted && isTarget(index);
      return (
        <g key={index}>
          {hit && <circle cx={cx} cy={cy} r={8} className="fill-[#2554FF]/25" />}
          <circle cx={cx} cy={cy} r={hit ? 4.5 : 3.5} className={hit ? 'fill-[#2554FF]' : targeted ? 'fill-white/15' : 'fill-slate-300'} />
        </g>
      );
    })}
  </svg>
);
