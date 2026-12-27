import type { FC } from 'react';
import Image from 'next/image';
import { TEAM, experienceLabel, teamLocale, teamPortrait } from '@/lib/team';

/**
 * Asoschidan tashqari 10 kishi: telefonda 2 ustun, kattaroq ekranda 5 × 2.
 * Portretlar oldindan 640×800 WebP (17–49 KB), shuning uchun `unoptimized`.
 */
const TeamGrid: FC<{ lang: string; eager?: boolean }> = ({ lang, eager = false }) => {
  const locale = teamLocale(lang);
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-8 p-0 md:grid-cols-5 md:gap-y-6">
      {TEAM.map((member) => (
        <li key={member.id} className="min-w-0">
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[var(--at-bg-2)]">
            <Image
              src={teamPortrait(member.id)}
              alt={`${member.name} — ${member.role[locale]}`}
              fill
              unoptimized
              loading={eager ? 'eager' : 'lazy'}
              className="object-cover object-top"
            />
          </div>
          <h3 className="mt-3 break-words text-base font-semibold leading-tight text-[var(--at-ink)]">{member.name}</h3>
          <p className="mt-1 text-sm leading-snug text-[var(--at-ink-2)]">{member.role[locale]}</p>
          <p className="mt-1 text-xs tabular-nums text-[var(--at-muted)]">{experienceLabel(member.years, locale)}</p>
        </li>
      ))}
    </ul>
  );
};

export default TeamGrid;
