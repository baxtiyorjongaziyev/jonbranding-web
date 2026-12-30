import { describe, expect, it, vi } from 'vitest';
import { FOUNDER, TEAM } from '@/lib/team';
import { PATENT_CERTIFICATES } from '@/lib/patent-certificates';
import { getServicePage } from '@/lib/service-pages/i18n';
import { PATENT_PAGE } from '@/lib/service-pages/patent';
import { textFields } from '@/lib/website-copy';
import { resolveRevalidationTargets } from '@/lib/revalidate-sanity';
import { mergeTeam } from './team';
import { mergeCertificates } from './certificates';

const photo = { asset: { _ref: 'image-abc123-640x800-webp' } };

describe('mergeTeam', () => {
  it('keeps the repo team while Studio has no members', () => {
    expect(mergeTeam([])).toEqual({ founder: FOUNDER, members: TEAM });
    expect(mergeTeam(null)).toEqual({ founder: FOUNDER, members: TEAM });
  });

  it('takes the Studio list, order and founder once members are published', () => {
    const team = mergeTeam([
      { _id: 'teamMember-baxtiyorjon', name: 'Baxtiyorjon.G', years: 9, isFounder: true, role: { uz: 'Asoschi' } },
      { _id: 'teamMember-hasan', name: 'Hasan.Y', years: 8, role: { uz: 'Ekspert', ru: 'Эксперт' } },
      { _id: 'a1b2', name: 'Yangi.A', years: 1, role: { uz: 'Dizayner' }, photo },
    ]);
    expect(team.founder).toMatchObject({ id: 'baxtiyorjon', years: 9, photo: '/images/team/baxtiyorjon.webp' });
    expect(team.members.map((member) => member.id)).toEqual(['hasan', 'a1b2']);
    expect(team.members[0].role).toEqual({ uz: 'Ekspert', ru: 'Эксперт', en: 'Ekspert', zh: 'Ekspert' });
    expect(team.members[1].photo).toContain('cdn.sanity.io/images/h6ymmj0v/production/abc123-640x800.webp');
  });

  it('drops incomplete entries instead of rendering a blank card', () => {
    const team = mergeTeam([
      { _id: 'new-without-photo', name: 'Rasmsiz', years: 1, role: { uz: 'Dizayner' } },
      { _id: 'teamMember-hasan', name: 'Hasan.Y', role: { uz: 'Ekspert' } },
    ]);
    expect(team.members).toEqual(TEAM);
  });
});

describe('mergeCertificates', () => {
  const row = {
    number: 'MGU 90001', brand: 'Sinov', owner: 'ALI V. V.', application: 'TB 1',
    filed: '2026-01-01', registered: '2026-01-11', classes: [35], industry: 'Savdo',
  };

  it('keeps the repo certificates while Studio has none', () => {
    expect(mergeCertificates([])).toBe(PATENT_CERTIFICATES);
    expect(mergeCertificates([{ ...row, filed: undefined }])).toBe(PATENT_CERTIFICATES);
  });

  it('takes the Studio list, reusing the repo mark for a known number', () => {
    const known = PATENT_CERTIFICATES[0];
    const result = mergeCertificates([row, { ...row, number: known.number }, row]);
    expect(result.map((cert) => cert.number)).toEqual(['MGU 90001', known.number]);
    expect(result[0].logo).toBeNull();
    expect(result[1].logo).toBe(known.logo);
  });

  it('keeps the count in the patent page copy equal to the certificate list', () => {
    const copy = { uz: '2 ta guvohnoma', ru: '2 свидетельств', en: '2 certificates', zh: '2 份证书' };
    for (const [lang, expected] of Object.entries(copy)) {
      const page = JSON.stringify(getServicePage(lang, 'patent', { count: 2, fastest: 9 }));
      expect(page, lang).toContain(expected);
      expect(page, lang).not.toMatch(/\{(certCount|fastestDays)\}/);
      expect(JSON.stringify(getServicePage(lang, 'patent')), lang).not.toMatch(/\{(certCount|fastestDays)\}/);
    }
  });

  it('still shows a Studio edit of a patent line that carries the count', async () => {
    const [path] = [...textFields(PATENT_PAGE)].find(([, value]) => value.includes('{certCount}'))!;
    vi.resetModules();
    vi.doMock('@/data/website-catalog.json', () => ({
      default: { copy: { uz: { patent: [{ path, value: 'Studio matni: 19 ta guvohnoma' }] } } },
    }));
    const { getServicePage: withEdit } = await import('@/lib/service-pages/i18n');
    expect(JSON.stringify(withEdit('uz', 'patent'))).toContain('Studio matni: 19 ta guvohnoma');
    vi.doUnmock('@/data/website-catalog.json');
    vi.resetModules();
  });
});

describe('webhook tags', () => {
  it('revalidates team and certificates by their own tag', () => {
    expect(resolveRevalidationTargets({ _type: 'teamMember' }).tags).toEqual(['sanity:team']);
    expect(resolveRevalidationTargets({ _type: 'certificate' }).tags).toEqual(['sanity:certificates']);
  });
});
