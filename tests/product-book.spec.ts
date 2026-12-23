import { test, expect } from '@playwright/test';
import uz from '../src/locales/uz.json';
import ru from '../src/locales/ru.json';
import en from '../src/locales/en.json';
import zh from '../src/locales/zh.json';

test('protected product book follows the route locale and handles clipboard failure', async ({ page }) => {
  test.setTimeout(120_000);
  const secret = process.env.SALES_TEAM_SECRET;
  test.skip(!secret, 'Requires the isolated E2E server team secret');
  if (!secret) return;

  await page.goto('/en/mahsulot-kitobi');
  await expect(page.getByRole('heading', { name: en.productBook.loginTitle })).toBeVisible();
  await expect(page.getByRole('tab')).toHaveCount(0);
  await expect(page.locator('video[src*="/videos/book-lessons/"]')).toHaveCount(0);
  await page.getByLabel(en.productBook.password, { exact: true }).fill(secret);
  await page.getByRole('button', { name: en.productBook.signIn, exact: true }).click();
  await expect(page.getByRole('tab', { name: en.productBook.services, exact: true })).toBeVisible({ timeout: 20_000 });

  for (const [lang, dictionary] of Object.entries({ uz, ru, en, zh })) {
    const labels = dictionary.productBook;
    await page.goto(`/${lang}/mahsulot-kitobi`);
    expect(await page.title()).toContain(labels.title);
    const book = page.getByRole('main').filter({ has: page.getByRole('heading', { level: 1, name: `${labels.heading} ${labels.headingAccent}`, exact: true }) }).last();
    await expect(book.getByRole('link', { name: labels.salesTechniques, exact: true })).toHaveAttribute('href', `${lang === 'uz' ? '' : `/${lang}`}/sotuv-texnikalari`);
    const lesson = book.getByRole('region', { name: labels.lesson.title, exact: true });
    await expect(lesson.getByRole('button')).toHaveCount(3);
    await lesson.locator('img').first().evaluate((img: HTMLImageElement) => img.decode());
    await lesson.getByRole('button').last().click();
    const player = lesson.locator('video');
    await expect.poll(() => player.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThanOrEqual(12);
    await expect.poll(() => player.evaluate((v: HTMLVideoElement) => v.textTracks[0]?.language)).toBe(lang);
    await expect.poll(() => player.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
    await player.evaluate((v: HTMLVideoElement) => v.pause());
    await book.locator('article').first().getByRole('button').first().click();
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    });
    await book.getByRole('button', { name: labels.copy, exact: true }).click();
    await expect(book.getByRole('status').first()).toHaveText(labels.copyError);

    await book.getByRole('tab', { name: labels.packages, exact: true }).click();
    await book.locator('article').filter({hasText:'START'}).getByRole('button', { name: labels.calculate, exact: true }).click();
    await expect(book.getByRole('tab', { name: labels.calc, exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(book.locator('aside')).toContainText('22 000 000');
    await expect(book.locator('aside')).not.toContainText('Arboun');
    for (const width of [375, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await book.evaluate(el => el.scrollWidth > window.innerWidth);
      expect(overflow).toBe(false);
      await expect(page.getByLabel('Mobile quick actions')).toHaveCount(0);
    }
  }

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/sotuv-texnikalari');
  const lesson = page.getByRole('region', { name: uz.salesBook.lesson.title, exact: true });
  await lesson.getByRole('button').last().click();
  await expect.poll(() => lesson.locator('video').evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThanOrEqual(18);
  await expect.poll(() => lesson.locator('video').evaluate((v: HTMLVideoElement) => v.textTracks[0]?.cues?.length)).toBe(4);
  await expect.poll(() => lesson.locator('video').evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
  await lesson.locator('img').first().evaluate((img: HTMLImageElement) => img.decode());
  const technique = page.locator('#techniques details').first();
  await technique.locator('summary').click();
  await expect(technique).toHaveAttribute('open', '');
  await expect(page.getByLabel('Mobile quick actions')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
