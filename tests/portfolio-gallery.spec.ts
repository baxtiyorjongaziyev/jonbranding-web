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

test('a case can be reviewed by keyboard, then the consultation can be opened', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 790 });
  await page.goto('/portfolio/savod', { waitUntil: 'domcontentloaded' });
  const cover = page.locator('[data-case-cover]');
  await expect(cover).toBeInViewport({ ratio: 0.8 });
  await expect(page.locator('[data-home-actions]')).toBeAttached();
  await expect.poll(() => cover.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const viewer = page.locator('[data-case-viewer]');
  await cover.focus();
  await page.keyboard.press('Enter');
  await expect(viewer).toBeVisible();
  const image = viewer.locator('img');
  const original = await image.getAttribute('src');
  await page.keyboard.press('ArrowRight');
  await expect(image).not.toHaveAttribute('src', original!);
  await page.keyboard.press('ArrowLeft');
  await expect(image).toHaveAttribute('src', original!);
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(cover).toBeFocused();
  const gallery = page.locator('[data-case-gallery] a').first();
  await gallery.click();
  await expect(viewer).toBeVisible();
  await expect(image).not.toHaveAttribute('src', original!);
  await page.keyboard.press('Escape');
  await expect(gallery).toBeFocused();
  await page.locator('[data-case-cta]').click();
  await expect(page.locator('[role="dialog"]:visible').first()).toBeVisible();
  await page.keyboard.press('Escape');
});

test('a case return link restores the chosen filter without adding parameters to the case', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/portfolio?utm_source=portfolio-qa', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-home-actions]')).toBeAttached();
  const select = page.locator('[data-work-filter] select');
  const category = await select.locator('option').nth(1).getAttribute('value');
  await select.selectOption({ index: 2 });
  await select.selectOption({ index: 3 });
  await select.selectOption(category!);
  const first = page.locator(cards).first();
  const detail = await first.getAttribute('href');
  await first.click();
  await expect(page).toHaveURL(url => url.pathname === detail && !url.search);
  const back = page.locator('.portfolio-detail a[href*="/portfolio"]').first();
  await expect(back).toHaveAttribute('href', '/portfolio?utm_source=portfolio-qa&category=' + category);
  await back.click();
  await expect(select).toHaveValue(category!);
  await expect(first).toHaveAttribute('href', detail!);
});

test('on a short landscape screen the case artwork remains reachable above consent', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto('/portfolio/savod', { waitUntil: 'domcontentloaded' });
  // Cookie settings mount with deferred page enhancements after hydration.
  await expect(page.locator('[data-cookie-consent-banner]')).toBeVisible({ timeout: 15_000 });
  const art = page.locator('[data-case-cover]');
  await expect.poll(() => art.evaluate(el => {
    const r = el.getBoundingClientRect();
    const bottom = document.querySelector('[data-cookie-consent-banner]')!.getBoundingClientRect().top;
    const limit = Math.min(r.bottom, bottom, innerHeight);
    const overlap = (limit - r.top) / r.height;
    return overlap >= .99 && el.contains(document.elementFromPoint(r.left + r.width / 2, limit - 6));
  })).toBe(true);
});

test('short landscape view shows both covers and keeps the filter reachable', async ({ page }) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto('/portfolio', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-cookie-consent-banner]')).toBeVisible({ timeout: 15_000 });
  const filter = page.locator('[data-work-filter] select');
  for (const [width, height] of [[460, 320], [568, 320], [640, 360], [812, 375]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.locator(cards).evaluateAll(links => {
      const top = document.querySelector('header')!.getBoundingClientRect().bottom;
      const bottom = document.querySelector('[data-cookie-consent-banner]')!.getBoundingClientRect().top;
      return links.slice(0, 2).filter(link => {
        const r = link.querySelector('img')!.getBoundingClientRect();
        return r.top >= top && r.bottom <= bottom && r.height >= 44 &&
          link.contains(document.elementFromPoint(r.left + r.width / 2, r.bottom - 3));
      }).length;
    })).toBe(2);
  }
  await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }));
  await expect(filter).toBeInViewport({ ratio: 1 });
  const key = await filter.locator('option').nth(1).getAttribute('value');
  await filter.selectOption(key!);
  await expect(page).toHaveURL(new RegExp('category=' + key));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator(cards).first()).toBeInViewport();
});
