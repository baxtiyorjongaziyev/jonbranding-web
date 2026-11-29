import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getDictionary, type Locale } from '@/lib/dictionaries';
import { getSalesContent } from '@/lib/sales-content';
import ProductBookPage from './page';
import { generateMetadata } from './layout';

const auth = vi.hoisted(() => ({ admin: false, team: false }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock('@/lib/admin/auth', () => ({
  ADMIN_COOKIE: 'admin', TEAM_COOKIE: 'team',
  verifyAdminSession: () => auth.admin, verifyTeamSession: () => auth.team,
}));
afterEach(() => { cleanup(); auth.admin = false; auth.team = false; });

describe('product book route', () => {
  it.each<Locale>(['uz', 'ru', 'en', 'zh'])('uses %s for protected login, content and metadata', async (lang) => {
    const params = Promise.resolve({ lang });
    const labels = (await getDictionary(lang)).productBook;
    render(await ProductBookPage({ params }));
    expect(screen.getByRole('heading', { name: labels.loginTitle })).toBeInTheDocument();
    expect(screen.getByLabelText(labels.password)).toBeInTheDocument();
    expect(screen.queryByText(getSalesContent(lang).serviceGroups[0].items[0].name)).not.toBeInTheDocument();
    cleanup();
    auth.team = true;
    render(await ProductBookPage({ params }));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(labels.heading);
    expect(screen.getByText(getSalesContent(lang).serviceGroups[0].items[0].name)).toBeInTheDocument();
    expect(await generateMetadata({ params })).toEqual({ title: labels.title, description: labels.description, robots: { index: false, follow: false, nocache: true } });
  });

  it('continues to allow admin access', async () => {
    auth.admin = true;
    render(await ProductBookPage({ params: Promise.resolve({ lang: 'en' }) }));
    expect(screen.getByRole('tab', { name: 'Services' })).toBeInTheDocument();
  });
});
