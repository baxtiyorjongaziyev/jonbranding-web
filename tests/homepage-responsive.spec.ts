import { expect, test } from '@playwright/test';

const viewports = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 375, height: 812 },
] as const;

test.describe('first paint', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });

  test('shows the homepage heading and description without waiting for hydration', async ({ page }) => {
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    const hero = page.locator('main .home-hero');
    await expect(hero.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(hero.locator('p').first()).toBeVisible();
    await expect(hero.getByTestId('hero-audit-trigger')).toBeVisible();
  });

  test('portfolio links retain their covers when JavaScript is off', async ({ page }) => {
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });
    const cards = page.locator('#work-list a.gal-tile[href]');
    await expect(cards.first()).toBeVisible();
    await cards.last().scrollIntoViewIfNeeded();
    // Poll from the test runner since the page cannot schedule a script loop.
    await expect.poll(() => cards.evaluateAll(links => links.length > 0 && links.every(link => {
      const image = link.querySelector('img');
      return image?.complete && image.naturalWidth > 0;
    })), { timeout: 15_000 }).toBe(true);
  });
});

for (const viewport of viewports) {
  test(`homepage renders through the full scroll on ${viewport.name}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/uz', { waitUntil: 'domcontentloaded' });

    await expect(page.locator('#savol')).toBeAttached();
    const layout = await page.locator('.jon-home').evaluate(async (home: HTMLElement) => {
      // Browsers omit skipped content-visibility sections from innerText.
      // Collect rendered lines throughout the scroll, counting each line once.
      const lines = new Set<string>();
      let overflow = 0;
      const step = Math.max(320, Math.floor(window.innerHeight * 0.75));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        for (const line of home.innerText.split('\n')) {
          const text = line.trim();
          if (text) lines.add(text);
        }
        const { scrollWidth, clientWidth } = document.documentElement;
        overflow = Math.max(overflow, scrollWidth - clientWidth);
      }
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
      return { overflow, visibleText: [...lines].join('\n').length };
    });

    await expect(page.locator('#xizmat')).toBeVisible();
    await expect(page.locator('#process')).toBeVisible();
    await expect(page.locator('#savol')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeInViewport();

    expect(layout.overflow).toBeLessThanOrEqual(1);
    expect(layout.visibleText).toBeGreaterThan(1_000);

    await page.screenshot({
      path: testInfo.outputPath(`homepage-${viewport.name}.png`),
      fullPage: true,
      animations: 'disabled',
    });
  });
}

test('homepage remains usable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/uz', { waitUntil: 'domcontentloaded' });

  const services = page.locator('#xizmat .service-row');
  await expect(services.first()).toBeVisible();
  await expect(services).toHaveCount(3);
});
