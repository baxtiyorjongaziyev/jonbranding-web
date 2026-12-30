import { expect, test } from '@playwright/test';

const cards = 'a[data-work-card]';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('at_modal_auto_popup_v1', '1'));
});

test.describe('portfolio on the initial response', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 568 } });

  test('keeps the gallery readable and navigable without JavaScript', async ({ page }) => {
    await page.goto('/uz/portfolio', { waitUntil: 'domcontentloaded' });
    const items = page.locator(cards);
    await expect(items.first()).toBeInViewport({ ratio: 0.8 });
    expect(await items.count()).toBeGreaterThan(1);
    await expect(page.locator('.jb-load-logo')).toHaveCount(0);
    await expect.poll(() => items.first().evaluate((link) => {
      const image = link.querySelector('img');
      const rect = image?.getBoundingClientRect();
      return image?.complete && image.naturalWidth > 0 && rect && rect.height > 0 &&
        link.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
    }), { timeout: 15_000 }).toBe(true);
    expect(await items.evaluateAll(links => links.every(link =>
      link.querySelector('img[src]') && link.querySelector('h2')?.textContent?.trim() &&
      !link.querySelector('a, button') && getComputedStyle(link).opacity === '1',
    ))).toBe(true);
    const href = await items.first().getAttribute('href');
    expect(href).toBeTruthy();
    await items.first().click();
    await expect(page).toHaveURL(url => url.pathname.replace(/\/$/, '') === href);
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('.jb-load-logo')).toHaveCount(0);
  });
});

for (const [lang, width, height] of [
  ['uz', 320, 568], ['ru', 375, 667], ['en', 768, 1024], ['zh', 1280, 800],
] as const) {
  test(`portfolio controls and the first project fit in ${lang} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(`/${lang}/portfolio`, { waitUntil: 'domcontentloaded' });
    const card = page.locator(cards).first();
    await expect(card).toBeInViewport({ ratio: 0.7 });
    await expect(page.locator('main h1')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const bounds = await page.locator('[data-work-filter]').evaluate(root => {
      const controls = Array.from(root.querySelectorAll('button, select'))
        .map(element => element.getBoundingClientRect()).filter(box => box.width > 0);
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        controls: controls.length,
        fit: controls.every(box => box.width >= 44 && box.height >= 44 &&
          box.left >= 0 && box.right <= window.innerWidth + 1),
      };
    });
    expect(bounds.overflow).toBe(0);
    expect(bounds.controls).toBeGreaterThan(0);
    expect(bounds.fit).toBe(true);
    await expect(card).toHaveAttribute('href', new RegExp('^' + (lang === 'uz' ? '' : '/' + lang) + '/portfolio/'));
  });
}

test('changing size, reloading and going Back retain the selected category', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/uz/portfolio?utm_source=portfolio-qa', { waitUntil: 'domcontentloaded' });
  const select = page.locator('[data-work-filter] select');
  await expect(select).toBeVisible();
  const firstOption = select.locator('option').nth(1);
  const key = await firstOption.getAttribute('value');
  const label = await firstOption.textContent();
  expect(key).toBeTruthy();
  await expect(page.locator('[data-home-actions]')).toBeAttached();
  await select.selectOption(key!);
  await expect(page).toHaveURL(new RegExp('utm_source=portfolio-qa&category=' + key));
  const href = await page.locator(cards).first().getAttribute('href');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(select).toHaveValue(key!);
  await page.locator(cards).first().click();
  await expect(page).toHaveURL(new RegExp(href! + '/?$'));
  await page.goBack({ waitUntil: 'domcontentloaded' });
  await expect(select).toHaveValue(key!);
  await expect(page.locator(cards).first()).toHaveAttribute('href', href!);
  await page.setViewportSize({ width: 1366, height: 800 });
  const group = page.locator('[data-work-filter]');
  await expect(group.locator('button[aria-pressed=true]')).toHaveText(label!);
  await group.locator('button').first().click();
  await expect(page).toHaveURL(/portfolio\?utm_source=portfolio-qa$/);
  await expect(page.locator('[data-portfolio-cta="end"] button')).toBeAttached();
});
