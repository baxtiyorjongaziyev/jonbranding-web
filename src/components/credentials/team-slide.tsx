'use client';

import type { FC } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Display, rise, Slide } from '@/components/credentials/deck';
import TeamGrid from '@/components/team/team-grid';
import { TEAM_COPY, experienceLabel, teamLocale, teamPortrait } from '@/lib/team';
import type { TeamData } from '@/lib/data/team';

const TeamSlide: FC<{ lang: string; team: TeamData }> = ({ lang, team }) => {
  const locale = teamLocale(lang);
  const copy = TEAM_COPY[locale];
  const { founder } = team;
  return (
    <Slide bg="#fff">
      <Display>{copy.title}</Display>
      <motion.p variants={rise} className="mt-3 text-base text-[var(--at-ink-2)] sm:text-lg">
        {copy.tagline}
      </motion.p>
      <motion.div variants={rise} className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,3.2fr)]">
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[var(--at-bg-2)]">
            <Image
              src={founder.photo ?? teamPortrait(founder.id)}
              alt={`${founder.name} — ${founder.role[locale]}`}
              fill
              unoptimized
              loading="eager"
              className="object-cover object-top"
            />
          </div>
          <h3 className="mt-4 text-2xl font-semibold leading-tight text-[var(--at-ink)]">{founder.name}</h3>
          <p className="mt-1 text-base text-[var(--at-ink-2)]">{founder.role[locale]}</p>
          <p className="mt-1 text-sm tabular-nums text-[var(--at-muted)]">{experienceLabel(founder.years, locale)}</p>
        </div>
        <TeamGrid lang={lang} members={team.members} eager />
      </motion.div>
    </Slide>
  );
};

export default TeamSlide;
