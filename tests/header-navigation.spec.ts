import { expect, test } from '@playwright/test';

test.describe('touch navigation', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('opens the drawer on the first tap and returns focus on close', async ({ page }) => {
    await page.goto('/uz');
    const toggle = page.getByRole('button', { name: 'Menyuni ochish' });
    await toggle.tap();
    const drawer = page.getByRole('dialog', { name: 'Jon.Branding' });
    await expect(drawer).toBeVisible();
    await expect(page.locator('html')).not.toHaveClass(/\blenis\b/);
    await expect(drawer.getByRole('link').first()).toBeVisible();
    await drawer.getByRole('button', { name: 'Menyuni yopish' }).tap();
    await expect(drawer).toBeHidden();
    await expect(toggle).toBeFocused();
    await toggle.tap();
    await expect(drawer).toBeVisible();
  });

  test('loads the locale menu on the first tap and changes language', async ({ page }) => {
    await page.goto('/uz?from=header');
    await page.getByRole('button', { name: 'Tilni o‘zgartirish' }).tap();
    await page.getByRole('menuitem', { name: 'English' }).tap();
    await expect(page).toHaveURL(/\/en\?from=header$/);
    await expect(page.getByRole('button', { name: 'Change language' })).toBeVisible();
  });
});

test('the Russian tablet header leaves room for the wordmark and the language menu', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/ru/narxlar');
  await page.evaluate(() => document.fonts.ready);
  const change = page.getByRole('button', { name: 'Сменить язык' });
  const brand = page.locator('header img[alt="Jon Branding"]');
  await expect(change).toHaveText(/^ru$/i, { useInnerText: true });
  await expect.poll(() => brand.evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThanOrEqual(100);
  await change.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'English' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(change).toBeFocused();
  await page.setViewportSize({ width: 1120, height: 768 });
  await expect(change).toHaveText(/^ru$/i, { useInnerText: true });
  await page.setViewportSize({ width: 1121, height: 768 });
  await expect(change).toHaveText('Русский', { useInnerText: true });
});

test('the assistant button stays clear of the cookie choices on tablets', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/uz');
  const banner = page.locator('[data-cookie-consent-banner]');
  const assistant = page.locator('[data-oisha-launcher]');
  await expect(banner).toBeVisible();
  await expect(assistant).toBeVisible({ timeout: 15000 });
  await expect.poll(() => assistant.evaluate(el =>
    el.getBoundingClientRect().bottom <= document.querySelector('[data-cookie-consent-banner]')!.getBoundingClientRect().top
  )).toBe(true);
  await banner.getByRole('button', { name: 'Rad etish' }).click();
  await expect(banner).toBeHidden();
  await expect(assistant).toHaveCSS('bottom', '24px');
});

test('desktop services support keyboard, hover, dismissal and direct links', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/portfolio');
  const trigger = page.locator('header nav details > summary');
  const services = page.locator('header nav details a[href="/xizmatlar"]');
  const logo = page.locator('header nav details a[href="/xizmatlar/logo-dizayni"]');
  await expect(trigger).toHaveText('Xizmatlar');
  await trigger.press('ArrowDown');
  await expect(services).toBeFocused();
  await services.press('ArrowDown');
  await expect(page.locator('header nav details a[href="/xizmatlar/neyming"]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(services).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.hover();
  await expect(services).toBeVisible();
  await logo.hover();
  await expect(logo).toBeVisible();
  await page.mouse.move(5, 500);
  await expect(services).toBeHidden();
  await trigger.press('Enter');
  await expect(logo).toBeVisible();
  await logo.click();
  await expect(page).toHaveURL(/\/xizmatlar\/logo-dizayni$/);
  await expect(services).toBeHidden();
});

test('a first keyboard activation, Escape and pointer hover work on desktop', async ({ page }) => {
  await page.goto('/uz');
  const toggle = page.getByRole('button', { name: 'Tilni o‘zgartirish' });
  await toggle.focus();
  await toggle.press('ArrowDown');
  const option = page.getByRole('menuitem', { name: 'English' });
  await expect(option).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(option).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.hover();
  await expect(option).toBeVisible();
});

test('loads the language menu on the first desktop hover', async ({ page }) => {
  await page.goto('/uz');
  await page.getByRole('button', { name: 'Tilni o‘zgartirish' }).hover();
  const option = page.getByRole('menuitem', { name: 'English' });
  await expect(option).toBeVisible();
  await option.hover();
  await option.click();
  await expect(page).toHaveURL(/\/en$/);
});

test('keeps wheel smoothing on desktop and follows reduced motion without losing focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/uz');
  const root = page.locator('html');
  await expect(root).toHaveClass(/\blenis\b/);
  const toggle = page.getByRole('button', { name: 'Tilni o‘zgartirish' });
  await toggle.focus();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(root).not.toHaveClass(/\blenis\b/);
  await expect(toggle).toBeFocused();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(root).toHaveClass(/\blenis\b/);
  await expect(toggle).toBeFocused();
});

test.describe('mobile pricing and enquiries', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, contextOptions: { reducedMotion: 'reduce' } });

  test('loads the requested page without preloading the homepage or unrelated case studies', async ({ page }) => {
    const extraRoutes = new Set<string>();
    page.on('request', (request) => {
      const url = new URL(request.url());
      // The layout's error fallback also participates in the initial module graph.
      if (request.resourceType() === 'script' && /\/chunks\/app\/(?:%5Blang%5D|\[lang\])\/page-/.test(url.pathname)) {
        extraRoutes.add('home script');
      }
      if (url.searchParams.has('_rsc') && (url.pathname === '/' || url.pathname.startsWith('/portfolio/'))) {
        extraRoutes.add(url.pathname);
      }
    });
    for (const route of ['/narxlar', '/xizmatlar/logo-dizayni']) {
      await page.goto(route);
      await expect(page.locator('[data-cookie-consent-banner]')).toBeVisible({ timeout: 15000 });
      expect([...extraRoutes]).toEqual([]);
    }
  });

  test('reaches service and package prices from the first screen and goes back to the list', async ({ page }) => {
    await page.goto('/');
    const shortcut = page.locator('header [data-mobile-prices]');
    await expect(shortcut).toBeInViewport({ ratio: 1 });
    await shortcut.tap();
    const index = page.locator('#price-index');
    const summary = index.locator('summary');
    await expect(summary).toBeInViewport({ ratio: 1 });
    await summary.tap();
    for (const id of ['service-logo', 'offer-standard']) {
      await index.locator('a[href="#' + id + '"]').tap();
      const section = page.locator('#' + id);
      await expect(page).toHaveURL(new RegExp('/narxlar#' + id + '$'));
      const heading = section.locator(id === 'service-logo' ? 'h3' : 'h2');
      await expect(heading).toBeInViewport({ ratio: 1 });
      if (id === 'service-logo') {
        await expect(section.locator('[data-pricing-order]')).toBeInViewport({ ratio: 1 });
      }
      await section.locator('a[href="#price-index"]').tap();
      await expect(summary).toBeInViewport({ ratio: 1 });
      await expect(index.locator('a').first()).toBeVisible();
    }
  });

  test('a portfolio enquiry lands on the matching price below the header', async ({ page }) => {
    await page.goto('/portfolio/diletta');
    await page.locator('[data-case-price]').tap();
    await expect(page).toHaveURL(/\/narxlar#service-visual-identity$/);
    const section = page.locator('#service-visual-identity');
    const title = section.locator('h3');
    await expect(title).toBeInViewport({ ratio: 1 });
    await expect.poll(() => title.evaluate(el =>
      el.getBoundingClientRect().top >= document.querySelector('[data-site-header]')!.getBoundingClientRect().bottom
    )).toBe(true);
    const cta = section.locator('[data-pricing-order]');
    await expect(cta).toBeInViewport({ ratio: 1 });
    await cta.tap();
    await expect(page.locator('#tariflar-service')).toHaveValue(await title.innerText());
    const dialog = page.locator('[data-mobile-overlay][role="dialog"]');
    for (const [width, height] of [[375, 667], [568, 320], [667, 375]]) {
      await page.setViewportSize({ width, height });
      await dialog.locator('fieldset label').last().evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(dialog.locator('button[aria-label]').first()).toBeInViewport({ ratio: 1 });
      await expect(dialog.locator('button[type="submit"]')).toBeInViewport({ ratio: 1 });
    }
    await page.keyboard.press('Escape');
    await expect(cta).toBeFocused();
  });

  test('keeps the Russian retry button clear of the cookie banner on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/ru/xizmatlar/logo-dizayni');
    const banner = page.locator('[data-cookie-consent-banner]');
    await expect(banner).toBeVisible({ timeout: 15000 });
    await page.locator('[data-service-intro] button').tap();
    const form = page.locator('[data-service-lead] form');
    const send = form.locator('button[type="submit"]');
    await send.tap();
    await expect(form.locator('[autocomplete=name]')).toBeFocused();
    await expect(form.getByRole('alert')).toHaveCount(2);
    await expect.poll(() => send.evaluate(button => {
      const b = button.getBoundingClientRect();
      const y = document.querySelector('[data-cookie-consent-banner]')!.getBoundingClientRect().top;
      return b.bottom <= y && button.contains(document.elementFromPoint(b.left + b.width / 2, b.bottom - 2));
    })).toBe(true);
  });

  test('keeps the form on failure and retries the same request without sending a real lead', async ({ page }) => {
    type Proof = { eventId: string; serviceKeys: string[] };
    type TestWindow = Window & { testEnquiries: Proof[] };
    // Never depend on network routing alone. Some WebKit builds bypass it.
    await page.route('**/api/submit-form', route => route.abort());
    await page.addInitScript(() => {
      const original = window.fetch.bind(window);
      const requests: Proof[] = [];
      (window as unknown as TestWindow).testEnquiries = requests;
      window.fetch = async (input, init) => {
        const url = new URL(input instanceof Request ? input.url : String(input), location.href);
        if (url.pathname !== '/api/submit-form') return original(input, init);
        const { eventId, serviceKeys } = JSON.parse(String(init?.body)) as Proof;
        requests.push({ eventId, serviceKeys });
        if (requests.length === 1) throw new TypeError('Offline');
        return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } });
      };
    });
    await page.goto('/xizmatlar/logo-dizayni');
    expect(await page.evaluate(() => (window as unknown as TestWindow).testEnquiries)).toEqual([]);
    const cta = page.locator('[data-service-intro] button');
    await expect(cta).toBeInViewport({ ratio: 1 });
    await cta.tap();
    const form = page.locator('[data-service-lead] form');
    const name = form.locator('[autocomplete="name"]');
    const phone = form.locator('[autocomplete="tel"]');
    const submit = form.locator('[type="submit"]');
    await expect(name).toBeFocused();
    await expect(submit).toBeInViewport({ ratio: 1 });
    await submit.tap();
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await name.fill('Test');
    await phone.fill('+12025550186');
    await submit.tap();
    const error = form.getByRole('alert');
    await expect(error).toBeFocused();
    await expect(error.locator('a[href^="tel:"]')).toBeInViewport({ ratio: 1 });
    await expect(name).toHaveValue('Test');
    await expect(phone).toHaveValue('+12025550186');
    await submit.tap();
    await expect(page.locator('[data-service-lead][role="status"]')).toBeFocused();
    const requests = await page.evaluate(() => (window as unknown as TestWindow).testEnquiries);
    expect(requests).toHaveLength(2);
    expect(requests[0].eventId).toBeTruthy();
    expect(requests[1]).toEqual(requests[0]);
    expect(requests[1].serviceKeys).toEqual(['logo']);
  });
});

test.describe('navigation before scripts run', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 375, height: 667 } });

  test('keeps prices, contact options and answers readable', async ({ page }) => {
    await page.goto('/narxlar');
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('#packages a[href^="tel:"]').first()).toBeVisible();
    await page.locator('#price-index summary').click();
    await page.locator('#price-index a[href="#service-logo"]').click();
    await expect(page.locator('#service-logo h3')).toBeInViewport();
    await expect(page.locator('#service-logo [data-pricing-order]')).toBeHidden();
    await page.goto('/xizmatlar/logo-dizayni');
    await expect(page.locator('[data-service-intro] a[href="#service-contact"]')).toBeVisible();
    const faq = page.locator('details[name="service-faq"]').first();
    await faq.locator('summary').click();
    await expect(faq.locator('div')).toBeVisible();
    // The desktop service disclosure also has a summary in the HTML. With
    // scripting disabled, only the fallback navigation should be visible.
    const header = page.locator('[data-site-header]');
    await expect(header.locator('summary:visible')).toHaveCount(1);
    const navigation = header.locator('noscript details');
    await expect(navigation.locator('summary')).toHaveText('Asosiy menyu');
    await navigation.locator('summary').click();
    await navigation.locator('a[href="/aloqa"]').click();
    await expect(page).toHaveURL(/\/aloqa$/);
    await expect(page.locator('main h1')).toBeVisible();
  });
});
