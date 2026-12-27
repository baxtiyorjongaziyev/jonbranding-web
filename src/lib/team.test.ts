import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FOUNDER, TEAM, experienceLabel, teamPortrait } from './team';

describe('team', () => {
  it('has the 11 approved people, each with a portrait and a role in every language', () => {
    const all = [FOUNDER, ...TEAM];
    expect(all.map((m) => m.id).sort()).toEqual([
      'ahror', 'asliddin', 'baxtiyorjon', 'dilbar', 'hasan', 'ifora',
      'isroil', 'mumtozmaxal', 'odil', 'rayxon', 'shahnoza',
    ]);
    for (const member of all) {
      expect(existsSync(`public${teamPortrait(member.id)}`), member.id).toBe(true);
      for (const role of Object.values(member.role)) expect(role).toBeTruthy();
    }
  });

  it('gives the founder the same role on the about page as in the team list', () => {
    const about = readFileSync('src/app/[lang]/haqimizda/haqimizda-client.tsx', 'utf8');
    const titles = [...about.matchAll(/founderTitle: '([^']+)'/g)].map((m) => m[1].toLowerCase());
    const roles = (['uz', 'ru', 'en', 'zh'] as const).map((l) => FOUNDER.role[l].split(' · ')[1].toLowerCase());
    expect(titles).toHaveLength(roles.length);
    roles.forEach((role, i) => expect(titles[i]).toContain(role));
  });

  it('declines years correctly', () => {
    expect([1, 2, 5].map((y) => experienceLabel(y, 'ru'))).toEqual(['1+ год опыта', '2+ года опыта', '5+ лет опыта']);
    expect(experienceLabel(1, 'en')).toBe('1+ year of experience');
    expect(experienceLabel(8, 'uz')).toBe('8+ yil tajriba');
  });
});
