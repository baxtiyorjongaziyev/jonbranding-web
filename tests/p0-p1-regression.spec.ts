import { expect, test } from '@playwright/test';
import english from '../src/locales/en.json';

const baseUrl = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:9002';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/testimonials**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ testimonials: [] }) })
  );
  await page.route('**/_next/image**', (route) => route.abort());
});

test('320px services stay inside the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(`${baseUrl}/en`, { waitUntil: 'domcontentloaded' });
  const rows = page.locator('.service-row');
  await expect(rows).toHaveCount(3, { timeout: 15_000 });

  const layout = await page.evaluate(() => {
    const serviceRows = Array.from(document.querySelectorAll<HTMLElement>('.service-row'));
    return {
      viewportWidth: document.documentElement.clientWidth,
      pageWidth: document.documentElement.scrollWidth,
      offenders: Array.from(document.querySelectorAll<HTMLElement>('body *'))
        .filter((element) => !element.closest('.at-marquee-track, .client-logos-track'))
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return {
            element: `${element.tagName.toLowerCase()}.${element.className}`,
            left: rect.left,
            right: rect.right,
          };
        })
        .filter(({ left, right }) => left < -0.5 || right > document.documentElement.clientWidth + 0.5)
        .slice(0, 12),
      rows: serviceRows.map((row) => {
        const rect = row.getBoundingClientRect();
        return { left: rect.left, right: rect.right, scrollWidth: row.scrollWidth, clientWidth: row.clientWidth };
      }),
    };
  });

  expect(layout.pageWidth, JSON.stringify(layout.offenders, null, 2)).toBeLessThanOrEqual(layout.viewportWidth);
  for (const row of layout.rows) {
    expect(row.left).toBeGreaterThanOrEqual(0);
    expect(row.right).toBeLessThanOrEqual(layout.viewportWidth + 0.5);
    expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);
  }
});

test('language routes expose one main landmark and one skip target', async ({ page }) => {
  for (const path of ['/', '/en', '/xizmatlar', '/en/xizmatlar']) {
    await page.goto(`${baseUrl}${path}`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('#main-content')).toHaveCount(1);
  }
});

// Oisha vidjeti faqat uz/ru tillarini biladi, shuning uchun u faqat shu sahifalarda yuklanadi.
test('Russian hero CTA opens the Oisha callback form, not a second site form', async ({ page }) => {
  // Haqiqiy vidjet tashqi serverdan keladi; stub faqat saytdagi bog'lanishni tekshiradi.
  await page.route('https://oisha.jonbranding.uz/**', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `window.OishaCallback = { applyPhones() {} };
      document.addEventListener('click', (e) => {
        if (e.target.closest && e.target.closest('[data-oisha-callback]')) window.__oishaOpens = (window.__oishaOpens || 0) + 1;
      });`,
    })
  );
  await page.goto(`${baseUrl}/ru`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('dialog', { name: 'Cookie' }).getByRole('button', { name: 'Отклонить' }).click();

  const script = page.locator('script[src="https://oisha.jonbranding.uz/api/callback-widget.js"]');
  await expect(script).toHaveCount(1, { timeout: 15_000 });
  await expect(script).toHaveAttribute('data-call-tracking', '1');
  await expect(script).toHaveAttribute('data-lang', 'ru');

  const trigger = page.getByTestId('hero-audit-trigger');
  await expect(trigger).toBeVisible({ timeout: 15_000 });
  await expect(trigger).toHaveAttribute('data-oisha-callback', '');
  await expect.poll(() => page.evaluate(() => typeof (window as any).OishaCallback)).toBe('object');
  await expect.poll(() => trigger.evaluate((element) => Object.keys(element).some((key) => key.startsWith('__reactProps')))).toBe(true);
  await trigger.click();

  await expect.poll(() => page.evaluate(() => (window as any).__oishaOpens || 0)).toBe(1);
  await page.waitForTimeout(1_000);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

// Inglizcha mehmonga ruscha vidjet emas, o'z tilidagi sayt formasi (konversiya auditi, K-3).
test('English hero CTA opens the site lead form in English, without the Oisha widget', async ({ page }) => {
  await page.route('https://oisha.jonbranding.uz/**', (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto(`${baseUrl}/en`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('script[src*="oisha.jonbranding.uz/api/callback-widget.js"]')).toHaveCount(0);
  await page.getByRole('dialog', { name: 'Cookie' }).getByRole('button', { name: 'Reject' }).click();

  const trigger = page.getByTestId('hero-audit-trigger');
  await expect(trigger).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => trigger.evaluate((element) => Object.keys(element).some((key) => key.startsWith('__reactProps')))).toBe(true);
  await trigger.click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveCount(1);
  await expect(dialog).toHaveAccessibleName('Free 20-minute consultation');
  // LeadModal'da xizmat tanlovi dropdown emas, checkbox'lar (238d9bd). Vidjetsiz
  // ochilganda "maslahat kerak" tanlangan bo'lishi va CRM'ga aynan shu qiymat
  // ketishi kerak — mijozga tasodifiy xizmat belgilanib qolmasin.
  const options = english.salesFlow.enquiryOptions;
  await expect(dialog.getByRole('checkbox')).toHaveCount(5);
  await expect(dialog.getByRole('checkbox', { checked: true })).toHaveCount(1);
  await expect(dialog.getByRole('checkbox', { name: options.consultation, exact: true })).toBeChecked();
  for (const service of [options.naming, options.logo, options.patent, options.packaging]) {
    await expect(dialog.getByRole('checkbox', { name: service, exact: true })).not.toBeChecked();
  }
  await expect(dialog.locator('#tariflar-service')).toHaveValue('Not sure — I need advice');
  await expect(page.getByRole('dialog', { name: /Free Brand Audit/i })).toHaveCount(0);
});

test('mobile quick actions keep a visible Oisha callback CTA after scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${baseUrl}/en`, { waitUntil: 'domcontentloaded' });
  const cta = page.locator('[data-mobile-quick-actions] [data-oisha-callback]');
  await expect(cta).toBeVisible({ timeout: 15_000 });
  await page.mouse.wheel(0, 2_500);
  await page.waitForTimeout(1_000);
  await expect(cta).toBeVisible();
});

test('the Chinese slide controls clear the consent bar on a wide, short screen', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 820 });
  await page.goto(`${baseUrl}/zh`, { waitUntil: 'domcontentloaded' });
  const banner = page.locator('[data-cookie-consent-banner]');
  await expect(banner).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const [controls, consent] = await Promise.all([
    page.locator('.home-controls').boundingBox(),
    banner.boundingBox(),
  ]);
  if (!controls || !consent) throw new Error('Missing slideshow or consent bar');
  expect(controls.y + controls.height).toBeLessThanOrEqual(consent.y);
});

test.describe('Small-screen slideshow', () => {
  test.use({ hasTouch: true, locale: 'uz-UZ', viewport: { width: 320, height: 568 } });

  test('Russian hero controls clear the consent bar with mobile browser toolbars visible', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 460 });
    await page.goto(`${baseUrl}/ru`, { waitUntil: 'domcontentloaded' });
    const banner = page.locator('[data-cookie-consent-banner]');
    await expect(banner).toBeVisible();
    await expect(page.getByTestId('hero-video-play')).toBeEnabled();
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of [[320, 460], [320, 425], [480, 320], [568, 272]]) {
      await page.setViewportSize({ width, height });
      const [contact, video, slides, consent] = await Promise.all([
        page.getByTestId('hero-audit-trigger').boundingBox(),
        page.getByTestId('hero-video-play').boundingBox(),
        page.locator('.home-controls').boundingBox(),
        banner.boundingBox(),
      ]);
      if (!contact || !video || !slides || !consent) throw new Error('Missing first-visit actions');
      expect(video.x).toBeGreaterThanOrEqual(contact.x + contact.width);
      for (const action of [contact, video, slides]) {
        expect(action.y + action.height, `${width} × ${height}`).toBeLessThanOrEqual(consent.y);
      }
    }
  });

  test('controls respond without scrolling, above both fixed bars', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => sessionStorage.setItem('at_modal_auto_popup_v1', '1'));
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    const banner = page.locator('[data-cookie-consent-banner]');
    await expect(banner).toBeVisible();
    await expect(page.getByTestId('hero-video-play')).toBeEnabled();
    await page.evaluate(() => document.fonts.ready);
    const controls = page.locator('.home-controls button');
    const actions = page.locator('.home-intro-actions > button, .home-controls > button');
    const project = page.locator('.home-hero-project');
    const first = await project.getAttribute('href');
    const toggle = controls.nth(1);
    const label = await toggle.getAttribute('aria-label');
    // A locator click could auto-scroll a covered button into view.
    const tap = async (index: number) => {
      const box = await controls.nth(index).boundingBox();
      if (!box) throw new Error('Missing slide control');
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    };
    for (const [width, height] of [[320, 425], [320, 480], [320, 568], [375, 667], [568, 272], [568, 320]]) {
      await page.setViewportSize({ width, height });
      await expect(controls).toHaveCount(3);
      await expect(actions).toHaveCount(5);
      await expect.poll(() => actions.evaluateAll(buttons => buttons.every(button => {
        const r = button.getBoundingClientRect();
        return Math.min(r.width, r.height) >= 44 &&
          button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }))).toBe(true);
      await expect(page.locator('.home-frames img').first()).toBeVisible();
      await tap(1);
      await expect(toggle).not.toHaveAttribute('aria-label', label!);
      await tap(2);
      await expect(project).not.toHaveAttribute('href', first!);
      await tap(0);
      await expect(project).toHaveAttribute('href', first!);
      await tap(1);
      await expect(toggle).toHaveAttribute('aria-label', label!);
    }
    await page.setViewportSize({ width: 320, height: 640 });
    await banner.getByRole('button').first().tap();
    await expect(banner).toBeHidden();
    await tap(2);
    await expect(project).not.toHaveAttribute('href', first!);
  });
});

test('reduced motion keeps manual slide controls and hydrates without replacing the page', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${baseUrl}/en`, { waitUntil: 'domcontentloaded' });
  await expect(page.getByTestId('hero-video-play')).toBeEnabled();
  await expect(page.locator('.home-slide-toggle')).toBeHidden();
  const project = page.locator('.home-hero-project');
  const first = await project.getAttribute('href');
  await page.locator('.home-controls button').last().click();
  await expect(project).not.toHaveAttribute('href', first!);
  expect(errors.filter(error => /hydrat|Minified React error #418/i.test(error))).toEqual([]);
});

for (const [width, height, format] of [[390, 844, 'portrait'], [1440, 900, 'wide']] as const) {
  test(`agency film loads only the ${format} edition on click`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const downloads = new Set<string>();
    page.on('request', (request) => {
      const path = new URL(request.url()).pathname;
      if (path.startsWith('/videos/agency/') && path.endsWith('.mp4')) downloads.add(path);
    });
    await page.addInitScript(() => sessionStorage.setItem('at_modal_auto_popup_v1', '1'));
    await page.goto(`${baseUrl}/en`, { waitUntil: 'domcontentloaded' });
    const play = page.getByTestId('process-video-play');
    await play.scrollIntoViewIfNeeded();
    await expect(page.locator('video[src*="/agency/"], iframe[src*="player.vimeo.com"]')).toHaveCount(0);
    expect(downloads.size).toBe(0);
    await play.click();
    const film = page.locator('dialog[open] video');
    await expect(film).toBeVisible();
    await expect.poll(() => film.evaluate((video: HTMLVideoElement) => [video.videoWidth, video.videoHeight]))
      .toEqual(format === 'wide' ? [1920, 1080] : [1080, 1920]);
    await expect.poll(() => film.evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0);
    expect([...downloads]).toEqual([`/videos/agency/jon-portfolio-${format}.mp4`]);
    await page.keyboard.press('Escape');
    await expect(film).toHaveCount(0);
    await expect(play).toBeFocused();
    await expect(page.getByTestId('process-video-fallback')).toHaveAttribute('href', '/en/portfolio');
  });
}

test('founder poster has a working video URL before hydration', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
    const link = page.getByTestId('founder-video-play');
    await expect(link).toHaveAttribute('href', /\.mp4$/);
    const response = await page.request.head(new URL((await link.getAttribute('href'))!, page.url()).href);
    expect(response.ok()).toBeTruthy();
  } finally {
    await page.close();
  }
});

test('founder playback opens on first click and restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.addInitScript(() => sessionStorage.setItem('at_modal_auto_popup_v1', '1'));
  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
  const trigger = page.getByTestId('founder-video-play');
  await expect(page.getByTestId('hero-video-play')).toBeEnabled();
  await trigger.click();
  const video = page.locator('dialog[open] video');
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute('src', (await trigger.getAttribute('href'))!);
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(video).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('round messages and regular reviews have separate mobile rails and archive links', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => sessionStorage.setItem('at_modal_auto_popup_v1', '1'));
  await page.goto(`${baseUrl}/#sharhlar`, { waitUntil: 'domcontentloaded' });
  const round = page.locator('#aylana-sharhlar');
  const regular = page.locator('#video-sharhlar');
  await expect(round.locator('.review-round-cover').first()).toBeVisible();
  await expect(regular.locator('.review-cover').first()).toBeVisible();
  await expect(round.locator('.review-cover:not(.review-round-cover), video, iframe')).toHaveCount(0);
  await expect(regular.locator('.review-round-cover')).toHaveCount(0);
  await round.locator('.review-controls button').last().click();
  const offset = () => round.locator('.review-rail').evaluate(strip => strip.scrollLeft);
  await expect.poll(offset).toBeGreaterThan(0);
  await expect(regular.locator('.review-rail')).toHaveJSProperty('scrollLeft', 0);

  await page.goto(`${baseUrl}/otzivlar#aylana`, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#aylana .review-round-cover').first()).toBeEnabled();
  await expect.poll(() => page.locator('#aylana-title').evaluate(el => el.getBoundingClientRect().top)).toBeLessThan(210);
  for (const id of ['video', 'audio', 'text', 'aylana']) {
    const link = page.locator(`.reviews-page nav a[href="#${id}"]`);
    await link.click();
    await expect(page.locator(`#${id}-title`)).toBeInViewport();
  }
  await expect(page.locator('#aylana .review-round-cover').first()).toBeVisible();
  await expect(page.locator('#video .review-cover').first()).toBeVisible();
  await expect(page.locator('#aylana .review-cover:not(.review-round-cover), #video .review-round-cover')).toHaveCount(0);
});

test('Telegram message loads on demand and its ring accepts keyboard seeking', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => sessionStorage.setItem('at_modal_auto_popup_v1', '1'));
  await page.goto(`${baseUrl}/otzivlar`, { waitUntil: 'domcontentloaded' });
  const open = page.locator('.review-round-cover').first();
  const frame = page.locator('.review-round-frame');
  await expect(frame).toHaveCount(0);
  await open.click();
  const player = frame.contentFrame();
  const video = player.locator('video');
  await expect(player.locator('.video-wrapper')).toHaveCSS('border-radius', '50%');
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0);
  await player.locator('#play').click();
  await expect(video).toHaveJSProperty('paused', true);
  const ring = player.getByRole('slider');
  await ring.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThanOrEqual(5);
  await page.keyboard.press('Escape');
  await expect(frame).toHaveCount(0);
  await expect(open).toBeFocused();
});

test('voice reviews link directly to the recordings without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto(`${baseUrl}/otzivlar`, { waitUntil: 'domcontentloaded' });
    const links = page.locator('#audio a.review-listen');
    await expect(links).toHaveCount(3);
    for (const link of await links.all()) {
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', /^\/audio\/[^/]+\.mp3$/);
      const path = await link.getAttribute('href');
      const response = await page.request.get(new URL(path!, page.url()).href, {
        headers: { Range: 'bytes=0-15' },
      });
      expect(response.status()).toBe(206);
      expect(response.headers()['content-type']).toContain('audio/mpeg');
      expect((await response.body()).length).toBe(16);
    }
  } finally {
    await page.close();
  }
});

test('voice reviews can play the same recording when Ogg is unavailable', async ({ page }) => {
  const requested = new Set<string>();
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/audio/')) requested.add(path);
  });
  await page.route('**/audio/*.ogg', route => route.abort());
  await page.goto(`${baseUrl}/otzivlar`, { waitUntil: 'domcontentloaded' });
  // Before this section hydrates the native MP3 link opens the file directly.
  // Exercise the inline player only after the same review grid is interactive.
  await expect(page.locator('#aylana .review-round-cover').first()).toBeEnabled();
  const voices = page.locator('#audio audio');
  await expect(voices).toHaveCount(3);
  await expect(voices.locator('source')).toHaveCount(0);
  expect(requested.size).toBe(0);
  for (const entry of await page.locator('#audio .review-audio').all()) {
    const voice = entry.locator('audio');
    await entry.locator('.review-listen').click();
    await expect(voice).toBeVisible();
    const original = await voice.locator('source').first().getAttribute('src');
    expect(original).toMatch(/\.ogg$/);
    await expect.poll(() => voice.evaluate((audio: HTMLAudioElement) => audio.currentTime)).toBeGreaterThan(0);
    const selected = await voice.evaluate((audio: HTMLAudioElement) => new URL(audio.currentSrc).pathname);
    expect(selected).toBe(original!.replace(/\.ogg$/, '.mp3'));
    expect(requested.has(selected)).toBe(true);
    await voice.evaluate((audio: HTMLAudioElement) => audio.pause());
  }
});

test('a slow round video keeps its own cover until it can show the first frame', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => sessionStorage.setItem('at_modal_auto_popup_v1', '1'));
  let release!: () => void;
  const waiting = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/*.mp4', async route => {
    await waiting;
    await route.continue();
  });
  const dialog = page.locator('dialog[open]');
  const player = page.frameLocator('.review-round-frame');
  const video = player.locator('video');
  const canvas = player.locator('.RoundVideo');
  try {
    await page.goto(`${baseUrl}/otzivlar`, { waitUntil: 'domcontentloaded' });
    const open = page.locator('.review-round-cover').first();
    const cover = await open.locator('img').getAttribute('src');
    await open.click();
    await expect(dialog.locator('.review-round-poster img')).toHaveAttribute('src', cover!);
    await expect(canvas).toHaveAttribute('aria-busy', 'true');
    await expect(video).toHaveCSS('opacity', '0');
    expect(await player.locator('#play').evaluate(el => getComputedStyle(el, '::after').animationName)).toBe('none');
  } finally {
    release();
  }
  await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0);
  await expect(canvas).toHaveAttribute('aria-busy', 'false');
  await expect(video).toHaveCSS('opacity', '1');
  await page.keyboard.press('Escape');
  await expect(page.locator('.review-round-poster, .review-round-frame')).toHaveCount(0);
});

test('an interrupted video can be retried in place with one click', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('at_modal_auto_popup_v1', '1'));
  let interrupted = true;
  await page.route('**/*.mp4', route => interrupted
    ? route.fulfill({ status: 503, contentType: 'text/plain', body: 'Unavailable' })
    : route.continue());
  await page.goto(`${baseUrl}/otzivlar`, { waitUntil: 'domcontentloaded' });
  await page.locator('.review-round-cover').first().click();
  const player = page.frameLocator('.review-round-frame');
  await expect(player.getByRole('status')).toBeVisible();
  await expect(player.locator('.RoundVideo')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('dialog[open] .review-round-poster img')).toBeVisible();
  interrupted = false;
  await player.locator('#play').click();
  await expect(player.getByRole('status')).toBeHidden();
  const video = player.locator('video');
  await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0);
  await expect(video).toHaveCSS('opacity', '1');
});

test.describe('Telegram video message touch controls', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } });

  test('a quick seek still lets the first tap pause or close', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'The swipe uses Chromium touch input.');
    await page.addInitScript(() => sessionStorage.setItem('at_modal_auto_popup_v1', '1'));
    await page.goto(`${baseUrl}/otzivlar`, { waitUntil: 'domcontentloaded' });
    await page.locator('.review-round-cover').first().tap();
    const frame = page.locator('.review-round-frame');
    const player = frame.contentFrame();
    const video = player.locator('video');
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
    const pad = await player.getByRole('slider').boundingBox();
    if (!pad) throw new Error('Missing seek ring');
    const input = await page.context().newCDPSession(page);
    const swipe = async (from: number, to: number) => {
      for (let step = 0; step <= 12; step++) {
        const angle = (from + (to - from) * step / 12) * Math.PI * 2;
        const x = pad.x + pad.width * (0.5 + Math.sin(angle) * 0.465);
        const y = pad.y + pad.height * (0.5 - Math.cos(angle) * 0.465);
        await input.send('Input.dispatchTouchEvent', {
          type: step ? 'touchMove' : 'touchStart',
          touchPoints: [{ x, y }],
        });
      }
      await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      const fraction = () => video.evaluate((v: HTMLVideoElement) => v.currentTime / v.duration);
      await expect.poll(async () => Math.abs(await fraction() - to)).toBeLessThan(0.04);
    };
    await swipe(0.2, 0.5);
    await expect(video).toHaveJSProperty('paused', false);
    await player.locator('#play').tap();
    await expect(video).toHaveJSProperty('paused', true, { timeout: 3000 });
    await swipe(0.5, 0.25);
    await expect(video).toHaveJSProperty('paused', true);
    await page.locator('dialog[open] > div > button').tap();
    await expect(frame).toHaveCount(0, { timeout: 3000 });
  });
});

for (const section of ['oldin-keyin', 'home-inquiry']) {
  test(`direct mobile link to #${section} reaches its streamed section`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.addInitScript(() => sessionStorage.setItem('at_modal_auto_popup_v1', '1'));
    await page.goto(`${baseUrl}/#${section}`, { waitUntil: 'domcontentloaded' });
    const target = page.locator(`.jon-home #${section}`);
    await expect(target).toBeInViewport({ ratio: 0.4 });
    await expect.poll(() => target.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThan(44);
    await page.mouse.wheel(0, -5000);
    await expect(target).not.toBeInViewport();
  });
}

test.describe('Mobile project comparisons', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } });

  test('the comparison stays reachable after layout and swipe', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'The swipe uses Chromium touch input.');
    await page.addInitScript(() => sessionStorage.setItem('at_modal_auto_popup_v1', '1'));
    await page.goto(`${baseUrl}/#oldin-keyin`, { waitUntil: 'domcontentloaded' });
    const section = page.locator('#do-posle');
    const picker = section.locator('.ba-picker button');
    // Locator taps may auto-scroll an already visible button and move the
    // comparison beneath the consent banner. Use actual viewport coordinates.
    const tap = async (index: number) => {
      const button = picker.nth(index);
      await expect(button).toBeEnabled();
      await expect(button).toBeInViewport({ ratio: 1 });
      await expect.poll(() => button.evaluate(async element => {
        const start = element.getBoundingClientRect();
        await new Promise(requestAnimationFrame);
        const r = element.getBoundingClientRect();
        return Math.abs(start.top - r.top) < 1 &&
          element.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      })).toBe(true);
      const box = await button.boundingBox();
      if (!box) throw new Error('Missing comparison control');
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    };
    await tap(1);
    const tabs = section.locator('[role="tab"]');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await tap(0);
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');

    const frame = section.locator('.ba-frame').first();
    await expect(frame).toBeInViewport({ ratio: 0.9 });
    await expect.poll(() => frame.evaluate(element => {
      const r = element.getBoundingClientRect();
      return [.8, .5, .2].every(x =>
        element.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height / 2)));
    })).toBe(true);
    const rect = await frame.boundingBox();
    if (!rect) throw new Error('Missing comparison artwork');
    const input = await page.context().newCDPSession(page);
    for (let i = 0; i <= 6; i++) {
      await input.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart',
        touchPoints: [{ x: rect.x + rect.width * (0.8 - i / 10), y: rect.y + rect.height / 2 }],
      });
    }
    await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  });
});
