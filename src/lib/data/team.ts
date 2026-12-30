import { cache } from 'react';
import { SANITY_TAGS, sanityFetch, urlFor } from '@/sanity/lib/client';
import { FOUNDER, TEAM, teamPortrait, type TeamLocale, type TeamMember } from '@/lib/team';
import { logger } from '@/lib/logger';

const QUERY = `*[_type == "teamMember"] | order(coalesce(order, 999) asc, name asc){
  _id, name, role, years, isFounder, photo
}`;

type Row = {
  _id: string;
  name?: string;
  role?: Partial<Record<TeamLocale, string>>;
  years?: number;
  isFounder?: boolean;
  photo?: { asset?: { _ref?: string } };
};

export type TeamData = { founder: TeamMember; members: readonly TeamMember[] };

const REPO_TEAM: TeamData = { founder: FOUNDER, members: TEAM };
const REPO_IDS = new Set([FOUNDER, ...TEAM].map((member) => member.id));

function toMember(row: Row): TeamMember | null {
  const id = row._id.replace(/^teamMember-/, '');
  const uz = row.role?.uz?.trim();
  if (!row.name?.trim() || !uz || typeof row.years !== 'number') return null;
  const photo = row.photo?.asset?._ref
    ? urlFor(row.photo).width(640).height(800).fit('crop').auto('format').url()
    : REPO_IDS.has(id) ? teamPortrait(id) : null;
  if (!photo) return null;
  return {
    id,
    name: row.name.trim(),
    years: row.years,
    role: { uz, ru: row.role?.ru?.trim() || uz, en: row.role?.en?.trim() || uz, zh: row.role?.zh?.trim() || uz },
    photo,
  };
}

/**
 * Studio'da jamoa e'lon qilingan bo'lsa, ro'yxat to'liq o'sha yerdan olinadi
 * (o'chirilgan a'zo qaytib kelmaydi). Bo'sh bo'lsa — repo zaxirasi.
 */
export function mergeTeam(rows: Row[] | null): TeamData {
  const valid = (rows ?? []).flatMap((row) => {
    const member = toMember(row);
    return member ? [{ member, isFounder: row.isFounder === true }] : [];
  });
  const founder = valid.find((entry) => entry.isFounder)?.member;
  const members = valid.filter((entry) => !entry.isFounder).map((entry) => entry.member);
  return { founder: founder ?? FOUNDER, members: members.length ? members : TEAM };
}

export const getTeam = cache(async (): Promise<TeamData> => {
  try {
    return mergeTeam(await sanityFetch<Row[]>(QUERY, {}, { tags: [SANITY_TAGS.all, SANITY_TAGS.team] }));
  } catch (error) {
    logger.warn('[team] Sanity teamMember o\'qilmadi, zaxira ishlatiladi', { error: String(error) });
    return REPO_TEAM;
  }
});
