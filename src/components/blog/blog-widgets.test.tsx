import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import uz from '@/locales/uz.json';
import ru from '@/locales/ru.json';
import en from '@/locales/en.json';
import zh from '@/locales/zh.json';
import solutionLabels from '@/locales/solutions/ui.json';
import { trackCtaClick } from '@/lib/analytics';
import CookieConsentBanner from '@/components/cookie-consent-banner';
import { BlogPostCta } from './blog-post-cta';
import { PREFERRED_SOURCES_URL, PreferredSourcesCard } from './preferred-sources-card';

let mockedPathname = '/blog/kuchli-brend-nomini-tanlash-uchun-7-qoida';

vi.mock('next/navigation', () => ({
  usePathname: () => mockedPathname,
}));

vi.mock('@/lib/analytics', () => ({ trackCtaClick: vi.fn() }));

describe('Blog PreferredSourcesCard & BlogPostCta', () => {
  it('distinguishes a shop guide service click from a consultation request', () => {
    const listener = vi.fn();
    window.addEventListener('openContactModal', listener, { once: true });
    render(<BlogPostCta lang="uz" slug="dokonga-nom-tanlash" title={solutionLabels.uz.shop} copy={uz.blogPost} />);
    const link = screen.getByRole('link', { name: solutionLabels.uz.shopAction });
    expect(link).toHaveAttribute('href', '/xizmatlar/neyming');
    link.addEventListener('click', event => event.preventDefault());
    fireEvent.click(link);
    expect(trackCtaClick).toHaveBeenCalledExactlyOnceWith({
      ctaText: solutionLabels.uz.shopAction, section: 'blog_post_cta',
      source: 'shop_guide_to_naming', page: '/blog/dokonga-nom-tanlash',
    });
    expect(listener).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: uz.blogPost.ctaButton }));
    expect(listener.mock.calls[0][0].detail.source).toBe('blog_shop_naming');
  });

  it('renders Google Preferred Sources button container, deeplink fallback, and localized RSS feed link without squeezing copy column', () => {
    const { container } = render(<PreferredSourcesCard lang="uz" copy={uz.blog} />);

    const aside = container.querySelector('aside');
    expect(aside?.innerHTML).not.toContain('sm:flex-row');
    expect(aside?.innerHTML).not.toContain('shrink-0');

    const actions = container.querySelector('[data-preferred-sources-actions]');
    expect(actions).not.toBeNull();
    expect(container.querySelector('[data-google-sdk-slot]')).not.toBeNull();

    const sdkContainer = container.querySelector('[google-add-preferred-source-btn]');
    expect(sdkContainer).not.toBeNull();
    expect(sdkContainer?.getAttribute('data-lang')).toBe('uz');

    const deeplink = screen.getByRole('link', { name: uz.blog.preferredAction });
    expect(deeplink).toHaveAttribute('href', PREFERRED_SOURCES_URL);
    expect(deeplink).toHaveAttribute('data-preferred-fallback');

    const rssLink = screen.getByRole('link', { name: uz.blog.rssLabel });
    expect(rssLink).toHaveAttribute('href', '/feed.xml?lang=uz');
  });

  it.each([
    ['ru', ru.blog],
    ['en', en.blog],
    ['zh', zh.blog],
  ] as const)('renders localized PreferredSourcesCard copy and RSS feed for %s', (locale, blogCopy) => {
    render(<PreferredSourcesCard lang={locale} copy={blogCopy} />);
    expect(screen.getByRole('heading', { name: blogCopy.preferredTitle })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: blogCopy.preferredAction })).toHaveAttribute('href', PREFERRED_SOURCES_URL);
    expect(screen.getByRole('link', { name: blogCopy.rssLabel })).toHaveAttribute('href', `/feed.xml?lang=${locale}`);
  });

  it('marks CookieConsentBanner with data-cookie-consent-banner so bottom-left callback FAB stays clear', () => {
    document.cookie = 'cookie_consent_accepted=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    mockedPathname = '/blog/kuchli-brend-nomini-tanlash-uchun-7-qoida';
    render(<CookieConsentBanner />);
    const dialog = screen.getByRole('dialog', { name: 'Cookie' });
    expect(dialog).toHaveAttribute('data-cookie-consent-banner');
    expect(dialog).not.toHaveAttribute('data-pricing-cookie');
  });

  it('dispatches openContactModal with patent context and links to patent calculator for trademark articles', () => {
    const listener = vi.fn();
    window.addEventListener('openContactModal', listener);

    render(
      <BlogPostCta
        lang="ru"
        slug="skolko-stoit-patent-2026"
        title="Сколько стоит патент"
        keywords={['товарный знак']}
        copy={ru.blogPost}
      />,
    );

    const consultButton = screen.getByRole('button', { name: ru.blogPost.ctaButton });
    fireEvent.click(consultButton);

    expect(listener).toHaveBeenCalledTimes(1);
    const event = listener.mock.calls[0][0] as CustomEvent;
    expect(event.detail).toEqual({
      section: 'blog_post_cta',
      source: 'blog_patent',
      service: ru.blogPost.ctaServicePatent,
      intent: 'consultation',
    });

    const secondaryLink = screen.getByRole('link', { name: ru.blogPost.ctaSecondaryPatent });
    expect(secondaryLink).toHaveAttribute('href', '/ru/xizmatlar/patent-kalkulyatori');

    window.removeEventListener('openContactModal', listener);
  });
});
