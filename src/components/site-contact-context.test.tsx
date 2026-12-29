import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { SiteContactProvider } from './site-contact-context';
import MobileNavBar from './layout/mobile-nav-bar';
import ContactPage, { generateMetadata } from '@/app/[lang]/aloqa/page';
import { GET as llmsText } from '@/app/llms.txt/route';
import { getSiteEntityGraph, ORGANIZATION_ID } from '@/lib/seo';
import { getSiteContacts } from '@/lib/site-contacts';

const { fetchSettings } = vi.hoisted(() => ({
  fetchSettings: vi.fn(async () => ({
    phone: '+998 90 123 45 67', telegramPersonal: 'https://t.me/test_sales',
    telegramChannel: 'https://t.me/test_updates/', instagram: 'https://www.instagram.com/test.studio/',
    linkedin: 'https://www.linkedin.com/in/test-owner/', extra: 'UNPUBLISHED_TEST_FIELD',
  })),
}));
vi.mock('@/sanity/lib/client', () => ({
  SANITY_TAGS: { all: 'all', settings: 'settings' }, sanityFetch: fetchSettings,
}));

describe('published contact destinations', () => {
  it.each(['uz', 'ru', 'en', 'zh'] as const)('uses the same public settings throughout %s', async lang => {
    const contacts = await getSiteContacts();
    expect(fetchSettings).toHaveBeenCalledWith(
      expect.stringContaining('_id == "siteSettings"'), {}, expect.objectContaining({ tags: ['all', 'settings'] }),
    );
    expect(JSON.stringify(contacts)).not.toContain('UNPUBLISHED_TEST_FIELD');

    const params = Promise.resolve({ lang });
    const meta = await generateMetadata({ params });
    expect(meta.description).toContain(contacts.phoneDisplay);
    const page = renderToStaticMarkup(await ContactPage({ params }));
    expect(page).toContain('href="https://www.instagram.com/test.studio/"');
    expect(page).toContain('@test.studio');
    expect(page).toContain('@test_sales');
    const nav = renderToStaticMarkup(<SiteContactProvider contacts={contacts}>
      <MobileNavBar lang={lang} initiallyVisible />
    </SiteContactProvider>);
    for (const html of [page, nav]) {
      expect(html).toContain('href="tel:+998901234567"');
      expect(html).toContain('href="https://t.me/test_sales"');
      expect(html).not.toContain('t.me/test_updates');
      expect(html).toContain('data-oisha-phone');
    }

    const organization = getSiteEntityGraph(lang, contacts)['@graph'].find(n => n['@id'] === ORGANIZATION_ID);
    expect(organization).toMatchObject({
      telephone: '+998901234567',
      sameAs: [contacts.instagramUrl, contacts.telegramChannelUrl, contacts.linkedinUrl],
    });
  });

  it('renders release text with the public number, messaging handle and channel', async () => {
    const response = await llmsText();
    const text = await response.text();
    expect(text).toContain('+998901234567 | Maslahat: @test_sales | Telegram kanal: @test_updates');
    expect(text).not.toContain('UNPUBLISHED_TEST_FIELD');
  });
});
